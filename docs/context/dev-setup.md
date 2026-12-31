# Dev Setup — Running, Database, Testing & Deployment

Read this when you need to run the apps, change the database schema, add tests or deploy.
For what the project is and how it fits together, see `project-overview.md`.

---

## Running Locally

Prerequisites: Node.js 20.9+, Python 3.11+ (venv uses 3.14), a Supabase project, an Anthropic
API key, and Docker (only for local Supabase).

```bash
# Terminal 1 — Next.js
cd apps/web
npm install
cp .env.local.example .env.local   # fill in Supabase keys
npm run dev                         # http://localhost:3000

# Terminal 2 — FastAPI
cd apps/api
python -m venv venv
venv\Scripts\Activate.ps1          # Windows PowerShell; macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env               # fill in Supabase + Anthropic keys
fastapi dev main.py                # http://localhost:8000
```

---

## Database (Supabase CLI, from the repo root)

```bash
npx supabase init                          # once
npx supabase link --project-ref <ref>      # once
npx supabase migration new <name>          # new migration
npx supabase start; npx supabase db reset  # apply locally (needs Docker)
npx supabase db push --remote              # apply to the linked project (without --remote: local)
```

Never edit a migration that has already been pushed; add a new one.

**Don't run `npx supabase config push` as is.** `supabase/config.jsonc` has the local `site_url` and a limit
of 2 emails an hour, which would overwrite the hosted settings and break live verification links.

---

## Testing

- FastAPI: Pytest, one test file per router in `/apps/api/tests/`
- Next.js: Vitest + React Testing Library; Playwright for E2E auth flows
- Not installed yet; add them when the first slice needs them
- Every spec's acceptance criteria maps 1:1 to a test

---

## Deployment

| App         | Platform           | Trigger                         |
| ----------- | ------------------ | ------------------------------- |
| `/apps/web` | Vercel             | Push to `main`                  |
| `/apps/api` | Railway            | Push to `main`                  |
| Database    | Supabase (managed) | `npx supabase db push --remote` (manual) |

Production URLs are set as environment variables in the Vercel and Railway dashboards.
