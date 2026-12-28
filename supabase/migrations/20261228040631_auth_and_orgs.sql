create table public.organisations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  plan_tier   text not null default 'free'
              check (plan_tier in ('free', 'starter', 'pro', 'agency')),
  created_at  timestamptz not null default now()
);

-- Profile row for each auth.users row. Created only by the trigger below.
create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  org_id      uuid not null references public.organisations(id),
  role        text not null default 'member' check (role in ('owner', 'member')),
  full_name   text,
  created_at  timestamptz not null default now()
);

create table public.invites (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organisations(id) on delete cascade,
  email       text not null,
  token_hash  text not null unique,          -- sha256 of the emailed token; raw token is never stored
  invited_by  uuid not null references public.users(id),
  accepted    boolean not null default false,
  claimed_user_id uuid unique,               -- id FastAPI gives the auth user it is about to create; read by the trigger
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

create index on public.users (org_id);
create index on public.invites (org_id);

-- At most one pending invite per email per org
create unique index invites_one_pending_per_email
  on public.invites (org_id, lower(email))
  where not accepted;

create schema if not exists private;
grant usage on schema private to authenticated;

-- Caller's org. SECURITY DEFINER so RLS policies can use it
-- without querying public.users from inside its own policy (infinite recursion).
create or replace function private.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select org_id from public.users where id = (select auth.uid())
$$;

-- "Bright Smile Dental" → "bright-smile-dental", then "-2", "-3", … on collision.
create or replace function private.unique_org_slug(p_name text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  base      text := coalesce(nullif(trim(both '-' from regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g')), ''), 'clinic');
  candidate text := base;
  n         int  := 1;
begin
  while exists (select 1 from public.organisations where slug = candidate) loop
    n := n + 1;
    candidate := base || '-' || n;
  end loop;
  return candidate;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite_id uuid;
  v_org_name  text := trim(new.raw_user_meta_data ->> 'org_name');
  v_org_id    uuid;
  v_role      text;
begin
  select id into v_invite_id from public.invites where claimed_user_id = new.id;

  if v_invite_id is not null then
    update public.invites
       set accepted = true
     where id = v_invite_id
       and not accepted
       and expires_at > now()
       and lower(email) = lower(new.email)
    returning org_id into v_org_id;

    if v_org_id is null then
      raise exception 'invalid or expired invite';
    end if;
    v_role := 'member';
  else
    if coalesce(v_org_name, '') = '' then
      raise exception 'org_name is required';
    end if;

    insert into public.organisations (name, slug)
    values (v_org_name, private.unique_org_slug(v_org_name))
    returning id into v_org_id;
    v_role := 'owner';
  end if;

  insert into public.users (id, org_id, role, full_name)
  values (new.id, v_org_id, v_role, new.raw_user_meta_data ->> 'full_name');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

alter table public.organisations enable row level security;
alter table public.users         enable row level security;
alter table public.invites       enable row level security;  -- no policies: service role only

create policy "members read own org"
  on public.organisations for select
  to authenticated
  using (id = (select private.current_org_id()));

create policy "members read users in own org"
  on public.users for select
  to authenticated
  using (org_id = (select private.current_org_id()));

-- Explicit Data API grants, so this doesn't depend on the project's default privileges.
revoke all on public.organisations, public.users, public.invites from anon, authenticated;
grant select on public.organisations, public.users to authenticated;
grant all on public.organisations, public.users, public.invites to service_role;

-- Used by FastAPI to reject invites for existing members. public.users has no email column,
-- so this reads auth.users. It's in public so FastAPI can call it, but only as service_role.
create or replace function public.is_org_member_email(p_org_id uuid, p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.users u
      join auth.users a on a.id = u.id
     where u.org_id = p_org_id
       and lower(a.email) = lower(p_email)
  )
$$;

revoke execute on function public.is_org_member_email(uuid, text) from public, anon, authenticated;
grant execute on function public.is_org_member_email(uuid, text) to service_role;
