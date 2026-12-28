# Dental Clinic Chatbot — Project Overview

🦷 **AI chatbots for dental clinics**, trained on each clinic's own documents and embedded on their website.

> Product name not final: the app currently uses **ChatClinic**.
> In code, the name is the `APP_NAME` constant (`apps/web/lib/constants.ts`).

---

## 📌 Problem (Core Idea)

Dental clinics answer the same patient questions all day:

- "What are your opening hours?"
- "Do you accept Delta Dental?"
- "How do I book an emergency appointment?"
- "Is teeth whitening covered by insurance?"

The answers already exist in the clinic's FAQs, policies and service menus, but patients can't
easily find them. So they phone, and front-desk staff spend their time on repeat questions.

➡️ **Clinics upload their documents once, and get an AI chatbot on their website that answers
patients 24/7 from those documents.**

---

## 🧑‍⚕️ Users

| Persona                         | Needs                                                  |
| ------------------------------- | ------------------------------------------------------ |
| Clinic owner                    | Sign up, create chatbots, upload docs, manage billing  |
| Practice manager / receptionist | Invited team member who manages chatbots and documents |
| Patient (website visitor)       | Quick, accurate answers without calling the clinic     |

Target market: dental clinics in the US. The dashboard is built for **non-technical** owners.

---

## ✨ Core Features

### A) Organisations & Auth

- Email + password sign-up with email verification
- One organisation per clinic; all data is scoped to the org
- Owner invites team members by email (roles: `owner`, `member`)

### B) Chatbots

- Each org can have multiple chatbots (e.g. Reception Bot, FAQ Assistant)
- Status: **Active** or **Draft**
- Configure, copy the embed code, view analytics

### C) Documents

- Upload FAQs, policies and service menus (PDF / TXT, max 10 MB)
- Uploaded documents are parsed, chunked and embedded automatically

### D) Chat Widget

- Embeddable script/iframe for the clinic's website
- Streams answers in real time

### E) Dashboard & Analytics

- Stats: chatbots, conversations this month, avg. response time, documents
- Per-chatbot conversation trends and a recent activity feed

### F) AI

- **RAG:** answers are grounded in the clinic's own documents
- Claude API for answers (model set by `ANTHROPIC_MODEL`, default `claude-opus-5-5`)
- Voyage AI for embeddings (Claude has no embeddings API); vectors stored in Supabase pgvector

---

## 🧱 Tech Stack

| Category   | Choice                                                    |
| ---------- | --------------------------------------------------------- |
| Frontend   | **Next.js 16** (App Router, React 19, Cache Components)   |
| Backend    | **FastAPI** (Python 3.14)                                 |
| Language   | TypeScript (web), Python (api)                            |
| Database   | Supabase Postgres + pgvector, managed by the Supabase CLI |
| Auth       | Supabase Auth via `@supabase/ssr` (cookie sessions)       |
| CSS / UI   | Tailwind CSS v4 + shadcn/ui, Inter, lucide-react          |
| AI         | Claude API (answers) + Voyage AI (embeddings)             |
| Email      | Supabase (verification) + Resend (invites)                |
| Payments   | Stripe (Checkout + Customer Portal)                       |
| Deployment | Vercel (web) · Railway (api) · Supabase (db)              |

---

## 🗂️ Monorepo Structure

```
/dental-chatbot
  /apps
    /web          Next.js — UI, auth flows, dashboard, embed widget
    /api          FastAPI — business logic, RAG pipeline, Claude API calls
  /supabase       Supabase CLI project: config.toml + migrations/   (not created yet)
  /docs
    /context      Project overview, AI workflow, coding standards, current feature
    /specs        Feature specs (one per slice / phase)
    /research     Prototype prompts
    /screenshots  Design mockups
  CLAUDE.md
```

Each app has its own `CLAUDE.md` with app-specific patterns, commands and env vars.  
Planned, not yet created: `/supabase`, `.env.example` files, `apps/api/main.py`, `docker-compose.yml` contents.

---

## 🔌 Architecture

Next.js (Vercel) serves the dashboard; the chat widget runs on clinic websites. Both talk to
FastAPI (Railway), which calls Claude, Voyage AI and Resend. Supabase holds the data and vectors.
Diagrams for the system, auth flow and RAG flow are in `architecture.md`.

**Rules that matter:**

- **Reads:** Next.js reads Supabase directly with the user's session; RLS limits results to their org.
- **Writes, business logic and AI** go through FastAPI. Full rule: `coding-standards.md` → Data Fetching.
- **RLS is not a safety net for FastAPI.** The API uses the service-role key, which bypasses
  RLS, so every API query must filter by the caller's `org_id` explicitly.
- The apps share no code. TS types for API responses are generated from FastAPI's
  `/openapi.json`, not hand-copied.

---

## 🗄️ Data Model

> Starting point; **it will evolve**. Each slice's spec holds the exact SQL and is the source of truth.

| Table                    | Purpose                                          | Defined in               |
| ------------------------ | ------------------------------------------------ | ------------------------ |
| `organisations`          | One per clinic; name, slug, `plan_tier`          | `01-auth.md`             |
| `users`                  | Profile per `auth.users` row; `org_id`, `role`   | `01-auth.md`             |
| `invites`                | Pending team invites (hashed tokens, 48h expiry) | `01-auth.md`             |
| `chatbots`               | Chatbots per org                                 | slice 02 (planned)       |
| `documents`              | Uploaded files per chatbot                       | slice 02 (planned)       |
| document chunks          | Text chunks + embeddings (pgvector)              | slice 03 (planned)       |
| conversations / messages | Widget chats, for analytics and activity         | slices 04 / 06 (planned) |

**Database rules:**

- RLS on every table. Default deny; explicit allow policies only.
- Schema changes are Supabase CLI migrations in `/supabase/migrations/<timestamp>_<name>.sql`.
  Postgres functions (triggers, RLS helpers, pgvector RPCs) live there too.
  Internal functions go in the `private` schema.
- No raw SQL in application code outside of migrations. Use the Supabase client.

---

## 💰 Monetization

| Plan    | Price   | Limits & features   |
| ------- | ------- | ------------------- |
| Free    | $0/mo   | Defined in slice 05 |
| Starter | $49/mo  | Defined in slice 05 |
| Pro     | $129/mo | Defined in slice 05 |
| Agency  | $299/mo | Defined in slice 05 |

> Stripe Checkout + Customer Portal. Webhooks update `organisations.plan_tier`.

---

## 🎨 UI / UX

- Clean, professional, trustworthy B2B SaaS for non-technical clinic owners
- Inspired by **Linear, Stripe Dashboard, Intercom**
- Light mode only for v1 (no dark mode)
- White cards on a slate-50 background, indigo-600 accent, Inter font
- Data-focused and information-dense, but not cluttered; no decorative illustrations

### Layout

- **Collapsible dark sidebar** (slate-900): nav, plan card + Upgrade, org and user block
- **Top bar:** page title, search (Ctrl/⌘+K), notifications, user menu
- Dashboard: stat cards → chatbot card grid → recent activity

### Responsive

- Sidebar: expanded on desktop, icons only on tablet, drawer on mobile
- Card grid goes 3 → 2 → 1 columns; touch-friendly actions

**Design reference:** `docs/screenshots/dashboard-mockup.png` (prompt: `docs/research/dashboard-prototype.md`).
It doesn't need to be pixel-perfect; use it as a base.

---

## 🛠️ Development Workflow

- Specs first: each slice or phase has a spec in `docs/specs/`. Implement against it; if code
  must diverge, update the spec.
- Track work in `docs/context/current-feature.md`. Workflow, branching and commit rules are in
  `ai-interaction.md`.
- One branch per feature, and a PR for every slice, even as a solo dev:

```
git switch -c feature/01-auth
```

- Never commit `.env` files (`.env` for api, `.env.local` for web; both gitignored).
  `SUPABASE_SERVICE_ROLE_KEY` is server-only, never in `NEXT_PUBLIC_*`.

Running locally, Supabase CLI commands, testing and deployment: see `dev-setup.md`.

---

## 🧭 Roadmap

Build in order. Each slice is shippable. Don't start slice N+1 until slice N passes its
acceptance criteria.

### **Dashboard UI** (mock data)

| Phase | Scope                                 | Spec                                 | Status |
| ----- | ------------------------------------- | ------------------------------------ | ------ |
| 1     | Shell, routes, design system          | `docs/specs/dashboard-ui-phase-1.md` | Done   |
| 2     | Dashboard home: stats + chatbot cards | `docs/specs/dashboard-ui-phase-2.md` | Done   |
| 3     | Activity feed, search, menus, polish  | `docs/specs/dashboard-ui-phase-3.md` | Done   |

### **MVP slices**

| #   | Slice                                     | Spec                            | Status |
| --- | ----------------------------------------- | ------------------------------- | ------ |
| 1   | Auth & Organisation Setup                 | docs/specs/01-auth.md           | Next   |
| 2   | Onboarding — Create Chatbot + Upload Docs | docs/specs/02-onboarding.md     | —      |
| 3   | RAG Pipeline — Ingest → Embed → Query     | docs/specs/03-rag-pipeline.md   | —      |
| 4   | Chat Widget — Embeddable iframe/script    | docs/specs/04-chat-widget.md    | —      |
| 5   | Stripe Billing — Plans + Usage Gates      | docs/specs/05-stripe-billing.md | —      |
| 6   | Analytics Dashboard                       | docs/specs/06-analytics.md      | —      |

### **Out of scope for v1**

OAuth / social login, SSO, MFA, dark mode, audit logs, and org deletion.

---

## 📌 Status

_Last updated: 2026-12-27_

- **Done:** dashboard UI phases 1–3. The dashboard home, sidebar, top bar, search palette and menus
  work on mock data from `apps/web/lib/data/`.
- **Placeholders:** the chatbots, documents, analytics and settings pages show "Coming soon". Sign out
  is disabled until slice 01, and the embed snippet is a stand-in until slice 04.
- **Not started:** the backend. `apps/api` only has its venv and dependencies, and `/supabase` doesn't
  exist yet.
- **Next:** slice 01, Auth & Organisation Setup (`docs/specs/01-auth.md`, drafted), starting with
  `supabase init`.
