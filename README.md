# ChatClinic

An AI chatbot builder for dental clinics. Clinics upload their own documents
(FAQs, service menus, policies) and embed a chatbot on their website that
answers patient questions using retrieval-augmented generation (RAG) over
those documents, powered by the Claude API.

**Live app:** https://dental-chatbot-teal.vercel.app/auth/login
**API docs:** https://dental-chatbot-production-dbb6b01f.up.railway.app/docs

> Status: early development. Slices 1 (auth) and 2 (chatbots and document uploads) are deployed. See the roadmap below.

---

## Architecture

```
Browser ──► Next.js 16 (Vercel)
               │  auth session (Supabase cookies), dashboard UI, Stripe webhooks
               │
               └──► FastAPI (Railway)
                       │  document ingestion, embeddings, retrieval, Claude calls
                       │
                       ├──► Supabase (Postgres + pgvector + Auth + Storage)
                       ├──► Voyage AI (embeddings)
                       └──► Claude API (answers)
```

This is the target design. Auth, team invites, chatbots and document uploads are live;
document processing, AI answers and billing arrive with their slices in the roadmap below.

- **Next.js** owns the UI, auth flows and billing. It never touches AI logic.
- **FastAPI** owns everything AI: ingestion, vector search, prompt building and
  streaming responses. It validates the Supabase JWT on every protected request.
- **Multi-tenancy:** every row belongs to an organisation. Row-Level Security
  is enabled on all tables, and the API scopes every query by `org_id`.

## Tech Stack

| Layer           | Technology                                                   |
| --------------- | ------------------------------------------------------------ |
| Frontend        | Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend         | FastAPI, Pydantic v2, Python 3.14                            |
| Database & Auth | Supabase (Postgres, pgvector, Auth, Storage)                 |
| AI              | Claude API (answers), Voyage AI (embeddings)                 |
| Payments        | Stripe                                                       |
| Email           | Resend                                                       |
| Hosting         | Vercel (web), Railway (api)                                  |

## Roadmap

Built as vertical slices. Each slice is shippable and has a spec in `docs/specs/`.

| #   | Slice                               | Spec                                         | Status   |
| --- | ----------------------------------- | -------------------------------------------- | -------- |
| 1   | Auth & organisation setup           | [01-auth](docs/specs/01-auth.md)             | Deployed |
| 2   | Create chatbot & upload documents   | [02-onboarding](docs/specs/02-onboarding.md) | Deployed |
| 3   | RAG pipeline (ingest, embed, query) | 03-rag-pipeline                              | Next     |
| 4   | Embeddable chat widget              | 04-chat-widget                               | Planned  |
| 5   | Stripe billing & plan limits        | 05-stripe-billing                            | Planned  |
| 6   | Analytics dashboard                 | 06-analytics                                 | Planned  |

## Repository Structure

```
/apps
  /web        Next.js frontend
  /api        FastAPI backend
/supabase     Supabase CLI config, migrations and email templates
/docs
  /context    Project overview, architecture and dev setup
  /specs      Feature specs, one per slice
CLAUDE.md     Project context for AI coding assistants
```

Each app has its own `CLAUDE.md` with conventions for that codebase.

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker (for local Supabase), or a hosted [Supabase](https://supabase.com) project
- A [Resend](https://resend.com) API key (for team invites)

### Run locally

```bash
# 1. Frontend
cd apps/web
npm install
cp .env.local.example .env.local   # fill in Supabase values
npm run dev                         # http://localhost:3000

# 2. Backend (new terminal)
cd apps/api
python -m venv venv
source venv/bin/activate            # Windows PowerShell: venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env               # fill in Supabase + Resend values
uvicorn main:app --reload          # http://localhost:8000
```

Interactive API docs are served at `http://localhost:8000/docs`.

### Database

Migrations live in `supabase/migrations/` and are managed with the Supabase CLI.
Run these from the repo root:

```bash
npx supabase start               # local stack (needs Docker); applies migrations on first start
npx supabase status              # local URL and keys for the env files
npx supabase db reset            # rebuild the local database (deletes local data)
npx supabase db push --remote    # apply new migrations to the linked hosted project
```

### Environment variables

See `apps/web/.env.local.example` and `apps/api/.env.example`. Never commit
real values. `SUPABASE_SERVICE_ROLE_KEY` is server-side only.

## Testing

```bash
cd apps/api && pytest tests/ -v
```

## Deployment

Pushes to `main` deploy automatically: `apps/web` to Vercel and `apps/api` to
Railway. Database migrations are applied manually.

## Author

Built by [Ian Madhara](https://ianmadhara.com).
