# Current feature

<!-- Feature name and short description   -->

**Slice 02: Onboarding (Create Chatbot & Upload Documents).** A clinic user can create a chatbot,
configure its basics and upload source documents to it, all org-scoped and plan-limited. It stops at
storage: no text extraction, embedding or chat.

**Spec:** `docs/specs/02-onboarding.md` (source of truth for the SQL, schemas and API contracts)

## Status

<!--  Not Started | In Progress | Completed
-->

In Progress

## Goals

<!-- Goals and requirements -->

### User stories

- **U1:** Clinic user: create a chatbot with a name
- **U2:** Clinic user: see all my clinic's chatbots in a grid
- **U3:** Clinic user: upload PDF, TXT or DOCX files to a chatbot
- **U4:** Clinic user: see each file's upload status and clear error messages
- **U5:** Clinic user: delete a document
- **U6:** Clinic user: edit name, welcome message, colour and language
- **U7:** Clinic owner: delete a chatbot and all its documents
- **U8:** Clinic user: be told clearly when I hit my plan limit
- **U9:** Team member: see and manage the same chatbots as the owner

### Scope

**Database** (one migration, `chatbots_documents`)

- Tables `chatbots` and `documents`, with RLS, grants, and slug and `updated_at` triggers
- Private `documents` storage bucket

**API** (`apps/api`, under `/api/v1`)

- `POST /chatbots`, `PATCH /chatbots/{id}`, `DELETE /chatbots/{id}` (owner only)
- `POST /documents/upload-pass`, `POST /documents`, `GET /documents/{id}/download-url`,
  `DELETE /documents/{id}`
- Plan limits in `core/plans.py`, `{code, message, limit}` errors, body size limit, CORS on `500`s

**Web** (`apps/web`)

- Chatbot grid, create form, and chatbot page with Overview, Documents, Settings and Embed Code tabs
- Reads from Supabase under RLS; writes through Server Actions; uploads from the browser with an
  upload pass
- Real chatbot and document stats; the remaining dashboard mock data removed

### Acceptance criteria

**Chatbots**

- [x] User creates a chatbot with only a name; defaults fill the rest
- [x] Slug is generated from the name; collisions within the org get `-2`, `-3`
- [x] Renaming a chatbot does not change its slug
- [x] Grid shows only the caller's org's chatbots, with correct document counts
- [x] Settings tab edits name, welcome message, colour and language, and persists
- [x] Sending `status`, `org_id` or `slug` in a PATCH body returns `422`
- [x] A blank name, or `null` for any field, returns `422`
- [x] Owner can delete a chatbot; its documents and storage objects are gone
- [x] Member attempting to delete a chatbot gets `403 forbidden`

**Documents**

- [x] PDF, TXT and DOCX under 10 MB upload successfully and appear with status `uploaded`
- [x] File over 10 MB returns `413` and shows a readable message
- [x] A body far over the limit is rejected before it is fully read, with or without a valid pass
- [x] Empty file returns `400`
- [x] `.exe` renamed to `.pdf` returns `415` (content check, not extension only)
- [x] Same file uploaded twice to one chatbot returns `409`; allowed in a second chatbot
- [x] Multi-file upload shows per-file progress and one failure does not block the rest
- [x] Deleting a document removes the row and the storage object
- [x] Download URL works, uses the original filename, and expires

**Plan limits**

- [x] On `free`, creating a second chatbot returns `403 plan_limit_reached` and the UI shows the banner
- [x] On `free`, uploading a 4th document to one chatbot returns `403 plan_limit_reached`
- [x] Changing `plan_tier` in the DB changes the limits with no code change

**Security**

- [x] Two-org test: org B cannot read, update, delete or upload to org A's chatbots or documents. API calls return `404`; Supabase reads return no rows
- [x] Every query in the API filters by `org_id`; there is no endpoint that accepts `org_id` from the client
- [x] No access or refresh token reaches browser code; an upload pass can't be used on any other endpoint
- [x] An expired or tampered upload pass returns `401`
- [x] Storage bucket is private; a direct object URL returns an error without a signed token
- [x] Original filename never appears in a storage path

**UX**

- [x] Loading, empty and error states exist for the grid and the Documents tab
- [x] Dashboard home shows real Total Chatbots and Documents counts
- [x] No mock data is left on the dashboard, in search or in notifications

### Definition of done

- [x] All acceptance criteria checked off
- [ ] Migration applied locally and to the hosted project (`npx supabase db push --remote`) before merging
- [x] Pytest passes for `test_chatbots.py` and `test_documents.py`
- [ ] Two-org isolation test run manually against the deployed app, not just locally
- [ ] A real 8 MB PDF uploaded successfully on the deployed stack (confirms Railway and Vercel limits are not in the way)
- [ ] `docs/specs/02-onboarding.md` status changed to Done and the roadmap in `docs/context/project-overview.md` updated
- [x] No file contents, signed URLs or upload passes logged anywhere

## Notes

<!-- Any extra notes -->

- **Progress:** built and tested end-to-end against local Supabase (2026-12-30). Remaining: the
  Railway secret, the hosted migration, merging, and the checks on the deployed app.
- **Before merging:** add `UPLOAD_PASS_SECRET` to Railway and push the migration to the hosted project.
  Merging to `main` deploys both apps.
- **Access tokens stay out of the browser.** Uploads use a 5-minute upload pass instead.
- **FastAPI uses the service role, which bypasses RLS**, so every query must filter by `org_id`.
- **To remove:** the placeholder page `/dashboard/chatbots/[id]/settings` (approved 2026-12-30).
- **Don't run `supabase config push` as is:** `supabase/config.jsonc` has the local `site_url` and a
  limit of 2 emails an hour, which would overwrite the hosted settings.
- **Still open from slice 01, before launch:** a verified email domain in Resend and password reset
  (slice 1b).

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
