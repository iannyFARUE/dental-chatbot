# Spec 02 — Onboarding: Create Chatbot & Upload Documents

**Slice:** 2 of 6
**Status:** Draft
**Last updated:** 2026-12-27
**Depends on:** 01-auth (authenticated user + org context)
**Blocks:** 03-rag-pipeline (consumes documents at status `uploaded`)

---

## Goal

An authenticated clinic user can create a chatbot, configure its basics, and
upload source documents (FAQs, service menus, policies) to it. Everything is
stored, org-scoped and plan-limited.

This slice stops at **storage**. No text extraction, chunking, embedding or
chat happens here. Documents sit at status `uploaded` until Slice 3 picks them
up. Do not build any of the RAG pipeline in this slice.

---

## User Stories

| ID  | As a…        | I want to…                                             | So that…                               |
| --- | ------------ | ------------------------------------------------------ | -------------------------------------- |
| U1  | Clinic user  | Create a chatbot with a name                           | I have somewhere to attach documents   |
| U2  | Clinic user  | See all my clinic's chatbots in a grid                 | I know what exists and its state       |
| U3  | Clinic user  | Upload PDF, TXT or DOCX files to a chatbot             | The bot can learn from them later      |
| U4  | Clinic user  | See each file's upload status and clear error messages | I know what worked and what to fix     |
| U5  | Clinic user  | Delete a document                                      | I can remove outdated information      |
| U6  | Clinic user  | Edit name, welcome message, colour and language        | The bot matches my clinic              |
| U7  | Clinic owner | Delete a chatbot and all its documents                 | I can clean up                         |
| U8  | Clinic user  | Be told clearly when I hit my plan limit               | I know what to do next                 |
| U9  | Team member  | See and manage the same chatbots as the owner          | The whole front desk can work together |

---

## Business Rules

1. **Org scoping.** Every chatbot and document belongs to exactly one org.
   A user can only see or touch rows in their own org. Cross-org access returns
   `404`, not `403`, so existence is not leaked.
2. **Roles.** `owner` and `member` can create/edit chatbots and upload/delete
   documents. Only `owner` can delete a chatbot.
3. **Chatbot status.** New chatbots are `draft`. Activation (`active`) requires
   at least one document at status `ready`, which cannot happen until Slice 3.
   In this slice the status is read-only and the UI shows no activate control.
4. **Document lifecycle.** `uploaded → processing → ready | failed`.
   This slice only ever writes `uploaded`. The other values exist in the schema
   so Slice 3 needs no enum migration.
5. **Allowed files.** PDF, TXT, DOCX. Max 10 MB per file. Non-empty.
6. **Duplicates.** The same file content (SHA-256) cannot be uploaded twice to
   the same chatbot. The same file may exist in two different chatbots.
7. **Plan limits** (provisional, confirm during Slice 5 pricing work):

| plan_tier | Max chatbots | Max documents per chatbot |
| --------- | ------------ | ------------------------- |
| free      | 1            | 3                         |
| starter   | 1            | 10                        |
| pro       | 3            | 50                        |
| agency    | 10           | 200                       |

Limits live in one place: `apps/api/core/plans.py` as a constant dict. Never
hardcode them in routers or in the frontend. The API returns the limit in
error responses so the UI never has to know the numbers.

---

## Data Model

Migration file: `apps/api/db/migrations/003_chatbots_documents.sql`

### Helper functions

```sql
-- Returns the calling user's org_id without triggering RLS recursion.
-- Use this in every org-scoped policy instead of a sub-select on public.users.
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select org_id from public.users where id = auth.uid()
$$;

revoke all on function public.current_org_id() from public;
grant execute on function public.current_org_id() to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
```

### `chatbots`

```sql
create table chatbots (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references organisations(id) on delete cascade,
  name             text not null check (char_length(name) between 2 and 60),
  slug             text not null,                      -- stable, not changed on rename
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

create trigger chatbots_set_updated_at
  before update on chatbots
  for each row execute function public.set_updated_at();

create index on chatbots(org_id);
```

### `documents`

```sql
create table documents (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organisations(id) on delete cascade,
  chatbot_id    uuid not null references chatbots(id) on delete cascade,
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

create index on documents(chatbot_id);
create index on documents(org_id);
```

`org_id` is denormalised onto `documents` on purpose: it makes RLS and
org-scoped queries a single-column check. The API must set it from the parent
chatbot row, never from the request.

### Row-Level Security

```sql
alter table chatbots  enable row level security;
alter table documents enable row level security;

create policy "chatbots_select_own_org" on chatbots
  for select to authenticated
  using (org_id = public.current_org_id());

create policy "documents_select_own_org" on documents
  for select to authenticated
  using (org_id = public.current_org_id());

-- No insert/update/delete policies on purpose.
-- All writes go through FastAPI with the service role.
```

### Storage

```sql
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;
-- No storage policies. The bucket is private and only the API
-- (service role) reads or writes it.
```

**Storage path:** `{org_id}/{chatbot_id}/{document_id}.{ext}`
The user's original filename is never used in the path. It is stored only in
`documents.filename` for display. This removes path traversal and unicode
filename problems entirely.

---

## API Contracts

All under `/api/v1`. All require `Authorization: Bearer <access_token>` and use
`Depends(get_org_id)`.

### Error shape (all endpoints)

```json
{
  "detail": {
    "code": "plan_limit_reached",
    "message": "Your plan allows 1 chatbot. Upgrade to add more.",
    "limit": 1
  }
}
```

`code` is machine-readable and drives UI behaviour. `message` is
human-readable and safe to show in a toast. Codes used in this slice:
`plan_limit_reached`, `duplicate_document`, `file_too_large`,
`unsupported_file_type`, `empty_file`, `not_found`, `forbidden`.

### Schemas (`models/schemas.py`)

```python
class CreateChatbotRequest(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    welcome_message: str | None = Field(default=None, max_length=280)
    primary_color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    language: Literal["en", "es", "fr"] | None = None

class UpdateChatbotRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")   # rejects status, org_id, slug
    name: str | None = Field(default=None, min_length=2, max_length=60)
    welcome_message: str | None = Field(default=None, max_length=280)
    primary_color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
    language: Literal["en", "es", "fr"] | None = None

class ChatbotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    org_id: UUID
    name: str
    slug: str
    status: Literal["draft", "active"]
    welcome_message: str
    primary_color: str
    language: str
    document_count: int = 0
    created_at: datetime
    updated_at: datetime

class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    chatbot_id: UUID
    filename: str
    file_ext: Literal["pdf", "txt", "docx"]
    size_bytes: int
    status: Literal["uploaded", "processing", "ready", "failed"]
    created_at: datetime
```

### Chatbots

| Method   | Path             | Notes                                                                         |
| -------- | ---------------- | ----------------------------------------------------------------------------- |
| `POST`   | `/chatbots`      | Body: `CreateChatbotRequest`. `201` + `ChatbotResponse`.                      |
| `GET`    | `/chatbots`      | Org's chatbots, newest first, each with `document_count`.                     |
| `GET`    | `/chatbots/{id}` | `404` if missing or other org.                                                |
| `PATCH`  | `/chatbots/{id}` | Partial update. Slug never changes on rename.                                 |
| `DELETE` | `/chatbots/{id}` | Owner only. `204`. Removes storage objects, then the row (documents cascade). |

Errors: `403 plan_limit_reached` on create at limit, `403 forbidden` on delete
by a non-owner, `404 not_found`, `422` validation.

### Documents

| Method   | Path                           | Notes                                                                                          |
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| `POST`   | `/documents`                   | `multipart/form-data`: `chatbot_id`, `file`. One file per request. `201` + `DocumentResponse`. |
| `GET`    | `/documents?chatbot_id=`       | Documents for one chatbot, newest first.                                                       |
| `GET`    | `/documents/{id}/download-url` | Returns `{ "url": "..." }`, a signed URL valid for 60 seconds.                                 |
| `DELETE` | `/documents/{id}`              | `204`.                                                                                         |

Errors on upload: `403 plan_limit_reached`, `404 not_found` (chatbot),
`409 duplicate_document`, `413 file_too_large`, `415 unsupported_file_type`,
`400 empty_file`.

### Upload processing order (server side)

Follow this order exactly. It puts the cheap checks first and makes failure
cleanup simple.

1. Authenticate, resolve `org_id`.
2. Load the chatbot **filtered by `org_id`**. Missing → `404`.
3. Count existing documents for the chatbot. At the plan limit → `403 plan_limit_reached`.
4. Read the upload in chunks up to `MAX_UPLOAD_BYTES + 1`. Over the cap → `413`. Do not trust the `Content-Length` header.
5. Zero bytes → `400 empty_file`.
6. Validate type by **extension allowlist and content**, never MIME header alone:
   - PDF: starts with `%PDF-`
   - DOCX: valid zip (`PK\x03\x04`) containing `word/document.xml` (check with `zipfile`)
   - TXT: decodes as UTF-8 (allow BOM) and contains no null bytes
   - Anything else → `415`
7. Compute SHA-256. Existing row with same `(chatbot_id, content_hash)` → `409`.
8. Generate `document_id`, build `storage_path`.
9. Upload bytes to the `documents` bucket.
10. Insert the row with `org_id` copied from the chatbot. If the insert fails, delete the storage object, then return `500`.
11. Return `201`.

---

## Frontend (Next.js)

### Routes

```
/app/dashboard
  page.tsx                          ← stats: real Total Chatbots + Documents, others "—"
  /chatbots
    page.tsx                        ← grid + empty state
    /new
      page.tsx                      ← create form
    /[id]
      page.tsx                      ← tabs, deep-linkable via ?tab=
```

Tabs on `/dashboard/chatbots/[id]`, matching the v0 mockup:

| Tab        | This slice                                                         |
| ---------- | ------------------------------------------------------------------ |
| Overview   | Placeholder: "Conversation analytics arrive with the chat widget." |
| Documents  | **Built**                                                          |
| Settings   | **Built**                                                          |
| Embed Code | Placeholder: "Available once your chatbot is active."              |

Default tab after creating a chatbot: `?tab=documents`.

### Components (`/components/chatbot/`)

- `ChatbotCard` — name, status badge, document count, created date, Configure button. Do **not** render Embed Code or Analytics buttons yet (hide, don't disable).
- `ChatbotForm` — shared by create and Settings tab. Zod schema + react-hook-form.
- `DocumentUploader` — drop zone and file picker, multi-file.
- `DocumentTable` — filename, size, status badge, uploaded date, download and delete actions.
- `DeleteChatbotDialog` and `DeleteDocumentDialog` — confirm dialogs. The chatbot dialog requires typing the chatbot name.
- `PlanLimitBanner` — shown when an API call returns `plan_limit_reached`. Links to `/dashboard/settings`.

### Upload UX

- Multiple files allowed. Upload **sequentially**, one request per file.
- Each file shows its own state: `Queued → Uploading → Uploaded` or `Failed` with the server's `message` and a Retry button.
- Client pre-validates extension and size (10 MB) for instant feedback. The server is still the authority.
- After each success, revalidate the document list.
- Success and error feedback uses toasts (shadcn `sonner`), matching the mockup micro-interactions.
- **Uploads go directly from the browser to FastAPI**, not through a Next.js route handler. Vercel's serverless request body limit (about 4.5 MB) would break 10 MB files.

### States every screen must handle

| Screen                 | Loading                      | Empty                                                                    | Error                                     |
| ---------------------- | ---------------------------- | ------------------------------------------------------------------------ | ----------------------------------------- |
| Chatbot grid           | Skeleton cards               | "Create your first chatbot" + primary button                             | Inline error with retry                   |
| Documents tab          | Skeleton rows                | "No documents yet. Upload your clinic's FAQs, service menu or policies." | Inline error with retry                   |
| Create / Settings form | Disabled submit with spinner | n/a                                                                      | Field errors from `422`, toast for others |

### Status badges

| Value      | Label      | Style                 |
| ---------- | ---------- | --------------------- |
| draft      | Draft      | slate-100 / slate-600 |
| active     | Active     | green-100 / green-700 |
| uploaded   | Uploaded   | blue-100 / blue-700   |
| processing | Processing | amber-100 / amber-700 |
| ready      | Ready      | green-100 / green-700 |
| failed     | Failed     | red-100 / red-700     |

Next to any chatbot whose documents are all `uploaded`, show a one-line note:
"Your documents are saved. Training starts in the next release." Remove this
note in Slice 3.

---

## Acceptance Criteria

### Chatbots

- [ ] User creates a chatbot with only a name; defaults fill the rest
- [ ] Slug is generated from the name; collisions within the org get `-2`, `-3`
- [ ] Renaming a chatbot does not change its slug
- [ ] Grid shows only the caller's org's chatbots, with correct document counts
- [ ] Settings tab edits name, welcome message, colour and language, and persists
- [ ] Sending `status`, `org_id` or `slug` in a PATCH body returns `422`
- [ ] Owner can delete a chatbot; its documents and storage objects are gone
- [ ] Member attempting to delete a chatbot gets `403 forbidden`

### Documents

- [ ] PDF, TXT and DOCX under 10 MB upload successfully and appear with status `uploaded`
- [ ] File over 10 MB returns `413` and shows a readable message
- [ ] Empty file returns `400`
- [ ] `.exe` renamed to `.pdf` returns `415` (content check, not extension only)
- [ ] Same file uploaded twice to one chatbot returns `409`; allowed in a second chatbot
- [ ] Multi-file upload shows per-file progress and one failure does not block the rest
- [ ] Deleting a document removes the row and the storage object
- [ ] Download URL works and expires

### Plan limits

- [ ] On `free`, creating a second chatbot returns `403 plan_limit_reached` and the UI shows the banner
- [ ] On `free`, uploading a 4th document to one chatbot returns `403 plan_limit_reached`
- [ ] Changing `plan_tier` in the DB changes the limits with no code change

### Security

- [ ] Two-org test: org B cannot read, update, delete or upload to org A's chatbots or documents. Every attempt returns `404`
- [ ] Every query in the API filters by `org_id`; there is no endpoint that accepts `org_id` from the client
- [ ] Storage bucket is private; a direct object URL returns an error without a signed token
- [ ] Original filename never appears in a storage path

### UX

- [ ] Loading, empty and error states exist for the grid and the Documents tab
- [ ] Dashboard home shows real Total Chatbots and Documents counts

---

## Tests

One test file per router, mapped to the criteria above.

`tests/test_chatbots.py`: create defaults, slug collision, rename keeps slug, PATCH rejects extra fields, plan limit on create, cross-org returns 404, member cannot delete, owner delete cascades.

`tests/test_documents.py`: happy path for each of the 3 types, oversize, empty, spoofed extension, duplicate hash same chatbot vs different chatbot, plan limit on upload, cross-org upload returns 404, delete removes storage object (mock storage client).

Mock Supabase and storage with `unittest.mock.patch`. Do not hit the real DB.

---

## Out of Scope (This Slice)

- Text extraction, chunking, embeddings, vector search (Slice 3)
- Activating a chatbot, public chatbot ID, embed snippet (Slice 4)
- Plan upgrade flow, Stripe, real pricing limits (Slice 5)
- Conversation and analytics data (Slice 6)
- Website URL scraping or crawling as a document source
- Pasting text directly as a document
- Document re-upload / versioning (delete and upload again instead)
- Per-chatbot access control inside an org
- Orphaned storage object cleanup job

---

## Implementation Notes

1. **Service role bypasses RLS.** FastAPI uses the service role key, so the RLS policies above do not protect API queries. Org isolation in the API is enforced only by filtering on `org_id` in code. Put the org filter inside small repository helpers (`get_chatbot_for_org(chatbot_id, org_id)`) so no router can forget it. RLS still matters as defence in depth for anything reading with the anon key.
2. **Fix the recursive policy from Slice 1 if you still have it.** A policy on `public.users` that sub-selects from `public.users` raises "infinite recursion detected in policy". If your `01-auth` policy does this, replace its sub-select with `public.current_org_id()` from this migration.
3. **New dependency:** FastAPI file uploads need `python-multipart`. Add it to `requirements.txt`.
4. **Reuse the slug helper** from Slice 1 (strip, lowercase, hyphenate, uniqueness suffix), scoped to `(org_id, slug)`.
5. **Plan limit race.** Count-then-insert can be beaten by two simultaneous requests. Acceptable at this stage (solo-clinic usage). Revisit with a Postgres function if abuse appears.
6. **Delete order.** Delete the DB row first, then the storage object. If the storage delete fails, log it and move on: an orphaned file is harmless, a row pointing at a missing file is a visible bug.
7. **Config.** Add `MAX_UPLOAD_BYTES = 10 * 1024 * 1024` to `core/config.py` and plan limits to `core/plans.py`. No new environment variables.
8. **Types.** If you use `/packages/shared-types`, add `Chatbot` and `Document` there once the response schemas settle.

---

## Definition of Done

- All acceptance criteria checked off
- Migration `003` applied to dev and production Supabase projects
- Pytest passes for `test_chatbots.py` and `test_documents.py`
- Two-org isolation test run manually against the deployed app, not just locally
- A real 8 MB PDF uploaded successfully on the deployed stack (confirms Railway and Vercel limits are not in the way)
- `docs/specs/02-onboarding.md` status changed to Done and the slice table in the root `CLAUDE.md` updated
- No file contents or signed URLs logged anywhere
