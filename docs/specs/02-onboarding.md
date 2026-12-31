# Spec 02 — Onboarding: Create Chatbot & Upload Documents

**Slice:** 2 of 6
**Status:** In progress (built; not deployed)
**Last updated:** 2026-12-30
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
5. **Allowed files.** PDF, TXT, DOCX. Max 10 MB per file (exactly 10 MB is allowed). Non-empty.
6. **Duplicates.** The same file content (SHA-256) cannot be uploaded twice to
   the same chatbot. The same file may exist in two different chatbots.
7. **Plan limits** (provisional, confirm during Slice 5 pricing work):

| plan_tier | Max chatbots | Max documents per chatbot |
| --------- | ------------ | ------------------------- |
| free      | 1            | 3                         |
| starter   | 1            | 10                        |
| pro       | 3            | 50                        |
| agency    | 10           | 200                       |

Limits live in one place: `apps/api/core/plans.py` as a constant dict, looked up by
the org's `plan_tier`. Never hardcode them in routers or in the frontend. The API returns the limit in
error responses so the UI never has to know the numbers.

---

## Data Model

One Supabase CLI migration, created with `npx supabase migration new chatbots_documents`
(it lands in `supabase/migrations/`).

### Helper functions

Internal functions go in the `private` schema. RLS policies reuse
`private.current_org_id()` from Slice 1; don't create another copy.

```sql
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
```

### `chatbots`

```sql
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
```

### `documents`

```sql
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
```

`org_id` is denormalised onto `documents` on purpose: it makes RLS and
org-scoped queries a single-column check. The API must set it from the parent
chatbot row, never from the request.

### Row-Level Security

```sql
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
```

### Storage

```sql
insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 10485760)  -- 10 MB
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
`Depends(get_org_id)`, except `POST /documents`, which takes an upload pass (see
[Upload pass](#upload-pass)).

**Reads don't go through FastAPI.** Following `coding-standards.md` → Data Fetching,
Server Components read chatbots and documents directly from Supabase under RLS. That's why
there are no `GET` endpoints for them here.

### Error shape (all endpoints in this slice)

```json
{
  "detail": {
    "code": "plan_limit_reached",
    "message": "Your plan allows 1 chatbot.",
    "limit": 1
  }
}
```

`code` is machine-readable and drives UI behaviour. `message` is
human-readable and safe to show in a toast. Codes used in this slice:
`plan_limit_reached`, `duplicate_document`, `file_too_large`,
`unsupported_file_type`, `empty_file`, `invalid_upload_pass`, `not_found`, `forbidden`,
`server_error`.

- Slice 1 endpoints and auth errors keep their plain-string `detail`, and FastAPI's own `422`
  responses keep their list. The web app must handle all three.
- `lib/api-client.ts` currently reads only string details. Extend `ApiError` with `code` and
  `limit`, and add an optional `code` and `limit` to the failed `ActionResult`, so the UI can show
  the plan limit banner.
- **Unexpected `500`s must carry CORS headers**, or the browser can't read them after a direct
  upload. The current `@app.exception_handler(Exception)` runs outside `CORSMiddleware`, so catch
  unexpected errors in a middleware registered *before* `CORSMiddleware` (which places it inside).

### Schemas (`models/schemas.py`)

```python
ChatbotName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]
WelcomeMessage = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=280)]
HexColor = Annotated[str, StringConstraints(pattern=r"^#[0-9A-Fa-f]{6}$")]
Language = Literal["en", "es", "fr"]

# Optional fields are typed without `| None`: they can be left out, but an explicit null is a 422
# instead of a database error. Always read these with model_dump(exclude_unset=True).

class CreateChatbotRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: ChatbotName
    welcome_message: WelcomeMessage = None   # the database fills in defaults
    primary_color: HexColor = None
    language: Language = None

class UpdateChatbotRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")   # rejects status, org_id, slug
    name: ChatbotName = None
    welcome_message: WelcomeMessage = None
    primary_color: HexColor = None
    language: Language = None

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

class UploadPassRequest(BaseModel):
    chatbot_id: UUID

class UploadPassResponse(BaseModel):
    upload_pass: str

class DownloadUrlResponse(BaseModel):
    url: str
```

### Chatbots

| Method   | Path             | Notes                                                                                                   |
| -------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| `POST`   | `/chatbots`      | Body: `CreateChatbotRequest`. `201` + `ChatbotResponse`.                                                |
| `PATCH`  | `/chatbots/{id}` | Partial update. Slug never changes on rename. An empty body returns the chatbot unchanged.              |
| `DELETE` | `/chatbots/{id}` | Owner only. `204`. Collect storage paths, delete the row (documents cascade), then the storage objects. |

Errors: `403 plan_limit_reached` on create at limit, `403 forbidden` on delete
by a non-owner, `404 not_found`, `422` validation.

### Documents

| Method   | Path                           | Notes                                                                                                                              |
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `POST`   | `/documents/upload-pass`       | Body: `UploadPassRequest`. `201` + `UploadPassResponse`. `404` if the chatbot is missing or in another org.                        |
| `POST`   | `/documents`                   | `Authorization: Bearer <upload_pass>`. `multipart/form-data`: `file`. One file per request. `201` + `DocumentResponse`.            |
| `GET`    | `/documents/{id}/download-url` | Returns `{ "url": "..." }`, a signed URL valid for 60 seconds that downloads the file under its original filename.                 |
| `DELETE` | `/documents/{id}`              | `204`. Deletes the row, then the storage object.                                                                                   |

Errors on upload: `403 plan_limit_reached`, `404 not_found` (chatbot),
`409 duplicate_document`, `413 file_too_large`, `415 unsupported_file_type`,
`400 empty_file`, `401 invalid_upload_pass`.

### Upload pass

Files go straight from the browser to FastAPI, but Slice 1 keeps access tokens in httpOnly
cookies, out of reach of browser code. So the browser gets a pass that can only upload a document:

1. A Server Action calls `POST /documents/upload-pass` with the user's access token.
2. FastAPI checks the chatbot belongs to the caller's org and returns a signed JWT (PyJWT, HS256).
   Claims: `sub` (user ID), `org_id`, `chatbot_id`, `aud: "document-upload"`, `exp` (5 minutes).
3. The browser sends the file to `POST /documents` with the pass as the bearer token.
4. FastAPI verifies the signature, `aud` and `exp`, and takes the user, org and chatbot **only** from
   the pass. A missing, invalid or expired pass → `401 invalid_upload_pass`.

Request a new pass for each file. A pass is accepted only by `POST /documents`, and that endpoint
doesn't accept access tokens. It's signed with `UPLOAD_PASS_SECRET`, a random value of at least
32 characters. Never log passes.

### Upload processing order (server side)

Follow this order exactly. It puts the cheap checks first and makes failure
cleanup simple.

0. **Before the endpoint runs:** a middleware on `POST /documents` rejects bodies larger than
   `MAX_UPLOAD_BYTES` plus 64 KB for multipart overhead → `413`. It checks `Content-Length` first,
   then counts the bytes as they arrive, because the header can be missing or wrong. This is needed
   because FastAPI reads the whole form body before running any endpoint code, including auth.
   Register it before `CORSMiddleware`, so the browser can read the `413`.
1. Verify the upload pass and take `user_id`, `org_id` and `chatbot_id` from it.
2. Load the chatbot **filtered by `org_id`**. Missing → `404`.
3. Count existing documents for the chatbot. At the plan limit → `403 plan_limit_reached`.
4. Read the file up to `MAX_UPLOAD_BYTES + 1`. Over the cap → `413`.
5. Zero bytes → `400 empty_file`.
6. Validate type by **extension allowlist and content**, never MIME header alone:
   - PDF: starts with `%PDF-`
   - DOCX: valid zip (`PK\x03\x04`) containing `word/document.xml` (check with `zipfile`)
   - TXT: decodes as UTF-8 (allow BOM) and contains no null bytes. If it doesn't decode, the message
     says how to fix it: "Save this text file with UTF-8 encoding and try again."
   - Anything else → `415`
7. Compute SHA-256. Existing row with same `(chatbot_id, content_hash)` → `409`.
8. Generate `document_id`, build `storage_path`.
9. Upload bytes to the `documents` bucket.
10. Insert the row with `org_id` copied from the chatbot. If the insert fails, delete the storage
    object, then return `409 duplicate_document` for a `(chatbot_id, content_hash)` unique violation
    (the same file uploaded twice at once), or `500` for anything else.
11. Return `201`.

---

## Frontend (Next.js)

### Routes

```
/app/dashboard
  page.tsx                          ← stats: real Total Chatbots + Documents, others "—"
  /chatbots
    page.tsx                        ← grid + empty state + "New chatbot" button
    /new
      page.tsx                      ← create form
    /[id]
      page.tsx                      ← tabs, deep-linkable via ?tab=
```

- **Remove** the placeholder route `/dashboard/chatbots/[id]/settings`; the Settings tab replaces it.
  Point the card's Configure button at `?tab=settings`.
- `/dashboard/documents` stays "Coming soon". Documents are managed inside each chatbot.
- A chatbot ID that doesn't exist, belongs to another org or isn't a valid UUID shows the not-found page.

### Data

- Reads go in `lib/data/`, using `lib/supabase-server.ts`. `getChatbots()` gets its document counts
  in the same query (`documents(count)`), and replaces the mock used by the dashboard, sidebar search
  and grid.
- Writes are Server Actions in `actions/chatbots.ts` and `actions/documents.ts` that call FastAPI.
  The file upload itself is the one browser-to-FastAPI call, still through `lib/api-client.ts`.
- Remove the remaining dashboard mocks. Conversations and response time show "—" with no trend, and
  recent activity and notifications show empty states until Slices 4 and 6 supply real data.

### Chatbot page tabs

Tabs on `/dashboard/chatbots/[id]`, matching the v0 mockup:

| Tab        | This slice                                                         |
| ---------- | ------------------------------------------------------------------ |
| Overview   | Placeholder: "Conversation analytics arrive with the chat widget." |
| Documents  | **Built**                                                          |
| Settings   | **Built**                                                          |
| Embed Code | Placeholder: "Available once your chatbot is active."              |

Default tab after creating a chatbot: `?tab=documents`.

### Components (`/components/chatbot/`)

- `ChatbotCard` (exists, change it) — name, status badge, document count, created date, Configure button. Remove the description, conversation count and sparkline. Do **not** render Embed Code or Analytics buttons yet (hide, don't disable).
- `ChatbotForm` — shared by create and Settings tab. Zod schema + react-hook-form. Create asks only for a name, so the defaults live in one place (the database); the Settings tab shows every field.
- `DocumentUploader` — drop zone and file picker, multi-file.
- `DocumentTable` — filename, size, status badge, uploaded date, download and delete actions.
- `DeleteChatbotDialog` and `DeleteDocumentDialog` — confirm dialogs. The chatbot dialog requires typing the chatbot name.
- `PlanLimitBanner` — shown when an API call returns `plan_limit_reached`. Shows the API's `message` and suggests deleting something to make room. No upgrade link until Slice 5 builds billing.

### Upload UX

- Multiple files allowed. Upload **sequentially**, one request per file.
- Each file shows its own state: `Queued → Uploading → Uploaded` or `Failed` with the server's `message` and a Retry button.
- Client pre-validates extension and size (10 MB) for instant feedback. The server is still the authority.
- After each success, refresh the document list (`router.refresh()`, since the upload doesn't go through a Server Action).
- If the request fails with no readable response (offline, connection dropped), show a generic message and Retry.
- Success and error feedback uses toasts (shadcn `sonner`), matching the mockup micro-interactions.
- **Uploads go directly from the browser to FastAPI** with an [upload pass](#upload-pass), not through a Next.js route handler. Vercel's serverless request body limit (about 4.5 MB) would break 10 MB files.

### States every screen must handle

| Screen                 | Loading                      | Empty                                                                    | Error                                     |
| ---------------------- | ---------------------------- | ------------------------------------------------------------------------ | ----------------------------------------- |
| Chatbot grid           | Skeleton cards               | "Create your first chatbot" + primary button                             | Inline error with retry                   |
| Documents tab          | Skeleton rows                | "No documents yet. Upload your clinic's FAQs, service menu or policies." | Inline error with retry                   |
| Create / Settings form | Disabled submit with spinner | n/a                                                                      | Field errors from Zod, toast for API errors |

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
- [ ] A blank name, or `null` for any field, returns `422`
- [ ] Owner can delete a chatbot; its documents and storage objects are gone
- [ ] Member attempting to delete a chatbot gets `403 forbidden`

### Documents

- [ ] PDF, TXT and DOCX under 10 MB upload successfully and appear with status `uploaded`
- [ ] File over 10 MB returns `413` and shows a readable message
- [ ] A body far over the limit is rejected before it is fully read, with or without a valid pass
- [ ] Empty file returns `400`
- [ ] `.exe` renamed to `.pdf` returns `415` (content check, not extension only)
- [ ] Same file uploaded twice to one chatbot returns `409`; allowed in a second chatbot
- [ ] Multi-file upload shows per-file progress and one failure does not block the rest
- [ ] Deleting a document removes the row and the storage object
- [ ] Download URL works, uses the original filename, and expires

### Plan limits

- [ ] On `free`, creating a second chatbot returns `403 plan_limit_reached` and the UI shows the banner
- [ ] On `free`, uploading a 4th document to one chatbot returns `403 plan_limit_reached`
- [ ] Changing `plan_tier` in the DB changes the limits with no code change

### Security

- [ ] Two-org test: org B cannot read, update, delete or upload to org A's chatbots or documents. API calls return `404`; Supabase reads return no rows
- [ ] Every query in the API filters by `org_id`; there is no endpoint that accepts `org_id` from the client
- [ ] No access or refresh token reaches browser code; an upload pass can't be used on any other endpoint
- [ ] An expired or tampered upload pass returns `401`
- [ ] Storage bucket is private; a direct object URL returns an error without a signed token
- [ ] Original filename never appears in a storage path

### UX

- [ ] Loading, empty and error states exist for the grid and the Documents tab
- [ ] Dashboard home shows real Total Chatbots and Documents counts
- [ ] No mock data is left on the dashboard, in search or in notifications

---

## Tests

One test file per router, mapped to the criteria above.

`tests/test_chatbots.py`: create defaults, PATCH rejects extra fields, nulls and blank names, plan limit on create, cross-org returns 404, member cannot delete, owner delete removes the storage objects.

`tests/test_documents.py`: happy path for each of the 3 types, upload pass (missing, expired, tampered, access token used instead), oversize file and oversize body, empty, spoofed extension, duplicate hash same chatbot vs different chatbot, simultaneous duplicate returns 409, plan limit on upload, cross-org upload pass returns 404, delete removes storage object (mock storage client).

Mock Supabase and storage by extending the `FakeSupabase` fixture in `tests/conftest.py`. Do not
hit the real DB. Slugs, cascades and RLS live in Postgres, so check those against local Supabase.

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
2. **Sync endpoints.** The Supabase client is synchronous, so write endpoints as plain `def`. Read uploads through `file.file.read()`.
3. **No new Python dependencies.** `python-multipart` and `PyJWT` are already in `requirements.txt`.
4. **Slug race.** Slugs are set by a trigger (Slice 1's helper only handles organisations). Two simultaneous creates with the same name can collide on `(org_id, slug)`; retry the insert once.
5. **Plan limit race.** Count-then-insert can be beaten by two simultaneous requests. Acceptable at this stage (solo-clinic usage). Revisit with a Postgres function if abuse appears.
6. **Delete order.** Delete the DB row first, then the storage object. For a chatbot, read its documents' storage paths before deleting the row. If the storage delete fails, log it and move on: an orphaned file is harmless, a row pointing at a missing file is a visible bug.
7. **Config.** Add `MAX_UPLOAD_BYTES = 10 * 1024 * 1024` to `core/config.py` and plan limits to `core/plans.py`. One new required env var, `UPLOAD_PASS_SECRET`: add it to `.env`, `.env.example`, `tests/conftest.py` and Railway. Railway needs it **before** this slice is merged, or the API won't start.
8. **Types.** Regenerate `apps/web/types/api.ts` from FastAPI's `/openapi.json` once the schemas settle.

---

## Definition of Done

- All acceptance criteria checked off
- Migration applied locally and to the hosted project (`npx supabase db push --remote`) before merging
- Pytest passes for `test_chatbots.py` and `test_documents.py`
- Two-org isolation test run manually against the deployed app, not just locally
- A real 8 MB PDF uploaded successfully on the deployed stack (confirms Railway and Vercel limits are not in the way)
- `docs/specs/02-onboarding.md` status changed to Done and the roadmap in `docs/context/project-overview.md` updated
- No file contents, signed URLs or upload passes logged anywhere
