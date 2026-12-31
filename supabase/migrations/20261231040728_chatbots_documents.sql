create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- "Reception Bot" → "reception-bot", then "-2", "-3", … within the org.
-- Runs on insert only, so renaming a chatbot never changes its slug.
create or replace function private.set_chatbot_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base      text := coalesce(nullif(trim(both '-' from regexp_replace(lower(new.name), '[^a-z0-9]+', '-', 'g')), ''), 'chatbot');
  candidate text := base;
  n         int  := 1;
begin
  while exists (select 1 from public.chatbots where org_id = new.org_id and slug = candidate) loop
    n := n + 1;
    candidate := base || '-' || n;
  end loop;
  new.slug := candidate;
  return new;
end;
$$;

create table public.chatbots (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.organisations(id) on delete cascade,
  name             text not null check (char_length(trim(name)) between 2 and 60),
  slug             text not null,                      -- set by trigger; not changed on rename
  status           text not null default 'draft'
                     check (status in ('draft', 'active')),
  welcome_message  text not null default 'Hi! How can I help you today?'
                     check (char_length(welcome_message) <= 280),
  primary_color    text not null default '#4F46E5'
                     check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  language         text not null default 'en'
                     check (language in ('en', 'es', 'fr')),
  created_by       uuid references public.users(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (org_id, slug)
);

create trigger chatbots_set_slug
  before insert on public.chatbots
  for each row execute function private.set_chatbot_slug();

create trigger chatbots_set_updated_at
  before update on public.chatbots
  for each row execute function private.set_updated_at();

-- No separate org_id index: the unique (org_id, slug) index covers it.

create table public.documents (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organisations(id) on delete cascade,
  chatbot_id    uuid not null references public.chatbots(id) on delete cascade,
  filename      text not null,               -- original name, display only
  file_ext      text not null check (file_ext in ('pdf', 'txt', 'docx')),
  size_bytes    bigint not null check (size_bytes > 0),
  content_hash  text not null,               -- sha256 hex
  storage_path  text not null unique,
  status        text not null default 'uploaded'
                  check (status in ('uploaded', 'processing', 'ready', 'failed')),
  uploaded_by   uuid references public.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  unique (chatbot_id, content_hash)
);

-- chatbot_id is covered by the unique (chatbot_id, content_hash) index.
create index on public.documents (org_id);

alter table public.chatbots  enable row level security;
alter table public.documents enable row level security;

create policy "members read own org chatbots"
  on public.chatbots for select
  to authenticated
  using (org_id = (select private.current_org_id()));

create policy "members read own org documents"
  on public.documents for select
  to authenticated
  using (org_id = (select private.current_org_id()));

-- No insert/update/delete policies on purpose.
-- All writes go through FastAPI with the service role.

-- Explicit Data API grants, as in Slice 1.
revoke all on public.chatbots, public.documents from anon, authenticated;
grant select on public.chatbots, public.documents to authenticated;
grant all on public.chatbots, public.documents to service_role;

insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 10485760)  -- 10 MB
on conflict (id) do nothing;
-- No storage policies. The bucket is private and only the API
-- (service role) reads or writes it.
