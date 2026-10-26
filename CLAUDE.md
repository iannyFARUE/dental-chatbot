# CLAUDE.md — Dental Clinic Chatbot SaaS (Monorepo Root)

Multi-tenant SaaS for dental clinics: an embeddable AI chatbot that answers patient
questions from each clinic's own documents. Next.js 16 (`apps/web`) + FastAPI (`apps/api`)

- Supabase + Claude API.

## Always loaded

@docs/context/project-overview.md
@docs/context/ai-interaction.md

## Read when relevant

- `docs/context/current-feature.md` — the feature in progress. Read before starting work; update it as you go.
- `docs/context/coding-standards.md` — read before writing code.
- `docs/context/dev-setup.md` — running the apps, Supabase CLI and migrations, testing, deployment.
- `docs/context/architecture.md` — diagrams of the system, auth flow and RAG flow.
- `docs/specs/NN-*.md` — the spec for the slice you're working on.
- `apps/web/CLAUDE.md`, `apps/api/CLAUDE.md` — app-specific patterns; loaded automatically when working in that app.
