# Current feature

<!-- Feature name and short description   -->

**Slice 01: Auth & Organisation Setup.** A clinic owner can sign up, verify their email, and land on a
dashboard scoped to their organisation. Every later slice assumes an authenticated user with an org
context in scope.

**Spec:** `docs/specs/01-auth.md` (source of truth for the SQL, code samples and API contracts)

## Status

<!--  Not Started | In Progress | Completed
-->

Completed

## Goals

<!-- Goals and requirements -->

### User stories

- **U1:** Clinic owner signs up with email + password
- **U2:** Clinic owner receives a verification email
- **U3:** Clinic owner logs in and is redirected to their org dashboard
- **U4:** Clinic owner invites a team member by email
- **U5:** Team member accepts an invite and sets a password
- **U6:** Any user logs out

### Scope

**Database** (one migration, `auth_and_orgs`)

- Tables `organisations`, `users` and `invites`, with indexes
- `private` schema helpers: `current_org_id()`, `unique_org_slug()`
- `handle_new_user()` trigger on `auth.users`: creates the org and profile, or accepts an invite, in
  the same transaction as sign-up
- RLS on every table; members can only read their own org and its users

**Web** (`apps/web`)

- Pages: `/auth/signup`, `/auth/login`, `/auth/verify-email`, `/auth/accept-invite`
- `/auth/confirm` route handler (`verifyOtp`)
- Server Actions `signUp`, `signIn`, `signOut` in `actions/auth.ts`, validated with Zod
- Supabase server client: `lib/supabase-server.ts` (no browser client; session cookies are httpOnly)
- Invite form on `/dashboard/settings`, owners only
- `proxy.ts` for session refresh and route protection; `dashboard/layout.tsx` re-checks the user

**API** (`apps/api`, under `/api/v1/auth/`)

- `GET /me`: current user + org
- `POST /invite`: owner only; emails a 48h invite link through Resend
- `POST /accept-invite`: creates the member account from an invite token

### Acceptance criteria

**Happy path**

- [x] User signs up → receives verification email → clicks link → lands on `/dashboard`
- [x] Signing up creates exactly one `organisations` row and one `public.users` row with `role = 'owner'`
- [x] User logs in with verified email → lands on `/dashboard` with org context from `/api/v1/auth/me`
- [x] Unverified user attempts login → sees "Please verify your email first"
- [x] Owner sends invite → invitee receives email → accepts → lands on `/dashboard` as `member`
- [x] Log out clears the session cookie and redirects to `/auth/login`

**Security**

- [x] `/dashboard/*` redirects to `/auth/login` when there is no user, both in proxy and in the dashboard layout
- [x] No access or refresh token appears in any JSON response, `localStorage` or client JS
- [x] `SUPABASE_SERVICE_ROLE_KEY` is never returned in any API response or exposed via `NEXT_PUBLIC_*`
- [x] Invite tokens are stored only as hashes
- [x] RLS prevents cross-org reads. Test with two orgs using each user's own session (not the service role).
- [x] `private.*` functions can't be called through the Supabase Data API

**Edge cases**

- [x] Signing up with an already-registered email shows the same "check your inbox" screen (no enumeration, no 500)
- [x] Org slug collision (two orgs with the same name) → `-2`, `-3` etc.
- [x] Inviting an email that is already in the org, or already has a pending invite, returns 409
- [x] An expired or already-used invite token returns 410

### Definition of done

- [x] All acceptance criteria checked off
- [x] Migration applies cleanly with `npx supabase db reset`
- [x] FastAPI endpoints tested with Pytest (happy path + key error cases, Supabase mocked)
- [x] RLS tested with two orgs using real user sessions
- [x] Next.js auth flow tested manually end-to-end in dev
- [x] `npm run build` and `npm run lint` pass
- [x] Deployed to Vercel + Railway with env vars set
- [x] No `console.log` or `print` of tokens or passwords anywhere in the codebase

## Notes

<!-- Any extra notes -->

- **Progress:** built, merged to `main`, and tested end-to-end against local Supabase, including a real
  invite email through Resend (2026-12-29). Deployed to Vercel + Railway with hosted Supabase, and
  tested end-to-end there.
- **Before launch:** a verified email domain in Resend (until then, real clinics can't receive emails)
  and password reset (slice 1b).
- **Don't run `supabase config push` as is:** `supabase/config.jsonc` has the local `site_url` and a
  limit of 2 emails an hour, which would overwrite the hosted settings.

- **Order:** migration first (`supabase init`, then write and apply it), then build the UI.
- **Sign-up and login don't go through FastAPI.** Server Actions call Supabase directly, so tokens stay
  in cookies.
- **Use `getUser()`, not `getSession()`**, for auth checks; `getSession()` doesn't verify the token.
- **FastAPI uses the service role, which bypasses RLS**, so every query must filter by `org_id`.
- **FastAPI auth:** use the shared `get_current_user` in `apps/api/core/dependencies.py`. No
  `SUPABASE_JWT_SECRET`.
- **Cache Components:** anything that reads the session is dynamic. Wrap it in `<Suspense>` and keep it
  out of `"use cache"` scopes.
- **Slug race:** two simultaneous sign-ups with the same org name can collide and one fails. Acceptable
  for v1; the user can retry.
- **Supabase settings:** "Confirm email" on, password policy (min 8, lowercase, uppercase, digits), Site
  URL and redirect allow list, and the Confirm signup template link pointed at `/auth/confirm`. Custom
  SMTP (Resend) before launch.
- **Env vars:** listed in the spec for `apps/web/.env.local` and `apps/api/.env`.
- **Out of scope:** OAuth, SSO/SAML, password reset (slice 1b, before launch), MFA, audit logs, org
  deletion / user removal, editing profile or org name.

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-12-26: Dashboard UI, Phase 1 (Shell, Routes & Design System).** Added shadcn/ui, design
  tokens, 8 placeholder routes, the responsive sidebar and top bar, and the mock-backed data layer.
  Also upgraded Next.js from 16.4.2 to 16.5.3 (security fix).
- **2026-12-26: Dashboard UI, Phase 2 (Dashboard Home).** Added the greeting header, four stat cards,
  and the chatbot card grid with status badges, sparklines and Configure / Embed code / Analytics
  actions. Each section has its own loading skeleton, and there's an empty state for no chatbots. Data
  is still mock-backed, and the embed snippet is a placeholder until slice 04.
- **2026-12-27: Dashboard UI, Phase 3 (Activity Feed, Top Bar & Polish).** Added the recent activity
  feed, search palette (Ctrl/⌘+K), notifications menu, user menu, plan tiers in `lib/plans.ts` and a
  skip link, plus an accessibility and responsive pass (Lighthouse accessibility 100). Added `cmdk`
  through shadcn's `command`. Sign out stays disabled until slice 01.
- **2026-12-29: Slice 01, Auth & Organisation Setup.** Added sign-up with email verification, login,
  sign out and team invites, with one organisation per clinic and RLS on every table. Created the
  Supabase project (migration, auth settings, email template) and the FastAPI backend (`/me`, `/invite`,
  `/accept-invite`). The dashboard now shows the real user and organisation. Deployed to Vercel, Railway
  and hosted Supabase.
