# Current feature

<!-- Feature name and short description   -->

None in progress. Next: slice 03, RAG Pipeline (`docs/specs/03-rag-pipeline.md`, draft for review).

## Status

<!--  Not Started | In Progress | Completed
-->

Not Started

## Goals

<!-- Goals and requirements -->

## Notes

<!-- Any extra notes -->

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
- **2026-12-30: Slice 02, Onboarding (Create Chatbot & Upload Documents).** Clinics can create, configure
  and delete chatbots, and upload, download and delete PDF, TXT and DOCX documents, within plan limits
  (`core/plans.py`). Files go from the browser straight to FastAPI with a 5-minute upload pass, so access
  tokens stay out of the browser, and are stored in a private Supabase bucket at status `uploaded`. The
  dashboard's mock data is gone. Deployed to Vercel, Railway and hosted Supabase.
- **2027-01-01: Landing Page.** Replaced the placeholder at `/` with a static page for clinic owners: hero with
  an example chat, how it works, features, safety, FAQ and sign-up links, plus an early access note that slice 4
  removes. Added a shared `Logo`, link preview image, sitemap, robots rules and a new favicon. Deployed to
  Vercel, with Lighthouse scores of 100 in every category on mobile and desktop.
