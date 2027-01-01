# Current feature

<!-- Feature name and short description   -->

**Landing Page.** Replace the placeholder at `/` with a page that tells a dental clinic owner within a few
seconds what DentalBot does, earns their trust, and gets them to create an account.

Spec: `docs/specs/landing-page.md` (source of truth, including the full page copy). Branch: `feature/landing-page`.

## Status

<!--  Not Started | In Progress | Completed
-->

In Progress

## Goals

<!-- Goals and requirements -->

### Page sections (`components/landing/`, arranged by `app/page.tsx`)

- [x] `LandingHeader`: logo, section links (hidden on mobile), **Log in** and **Create free account**; sticky
- [x] `EarlyAccessNote`: above the hero heading, until slice 4 is live
- [x] `Hero` and `ExampleChat`: headline, call to action, and a labelled, non-animated example chat in HTML
- [x] `Problem`: the same questions, all day long
- [x] `HowItWorks` (`#how-it-works`): three steps
- [x] `Features`: four cards with `lucide-react` icons
- [x] `Safety` (`#safety`): four points, the most important section for this audience
- [x] `Faq` (`#faq`): six questions in native `<details>` elements
- [x] `FinalCta`: dark `slate-900` background
- [x] `LandingFooter`: logo, © and current year, log in and sign-up links. No links to pages that don't exist

### Supporting work

- [x] Move the inline logo from `app/auth/layout.tsx` to `components/common/Logo.tsx` and use it in both places
- [x] Page title and description, and replace the inaccurate description in `app/layout.tsx`
- [x] `SITE_URL` in `lib/constants.ts` (from `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`), used
      for `metadataBase`
- [x] `app/opengraph-image.tsx` (1200 × 630), `app/sitemap.ts` (`/` only) and `app/robots.ts` (blocks `/dashboard`
      and `/auth`)
- [x] Replace the default `favicon.ico` with the product mark

### Acceptance criteria

Content:

- [x] A visitor can tell what the product is and who it's for without scrolling, on a phone and a laptop
- [x] Every claim is true today or covered by the early access note
- [x] No invented testimonials, numbers, logos or compliance claims
- [x] Every link works. There are no `#` placeholders

Behaviour:

- [x] **Create free account** opens sign-up, and **Log in** opens login
- [ ] A signed-in visitor clicking either one lands on the dashboard
- [x] Header links scroll to the right section, with its heading visible
- [x] The page and FAQ work with JavaScript turned off

Quality:

- [x] No sideways scrolling at 360px, 768px and 1280px
- [x] One `h1`, headings in order, full keyboard use and visible focus
- [x] Text contrast of at least 4.5:1, including on the dark section
- [ ] Lighthouse on the deployed page: 95+ for Performance, Accessibility, Best Practices and SEO
- [ ] Sharing the link shows the title, description and image
- [x] `/` is static in the build output. `npm run lint` and `npm run build` pass

### Definition of done

- [ ] All acceptance criteria checked off, including on the deployed site
- [x] Live app link in `README.md` points to `/` instead of `/auth/login`
- [ ] Spec set to Done, and the roadmap in `project-overview.md` updated

## Notes

<!-- Any extra notes -->

**Content rules**

- Write for busy, non-technical clinic owners: no "RAG", "embeddings", "LLM" or "vector"
- No compliance claims ("HIPAA compliant", "secure" badges), no accuracy promises, no booking claims
- The name always comes from `APP_NAME`

**Technical**

- Server Components only: no `"use client"`, data fetching, cookies or session reads. `proxy.ts` already redirects
  signed-in visitors
- No new packages. Same design tokens as the dashboard, no new colours
- Cache Components rejects reading the current time during prerendering, so check the installed Next.js docs for
  the footer year
- Smooth scrolling only without a reduced-motion preference. Sections need a scroll margin for the sticky header

**Early access note:** change its text once slice 3 is live. Slice 4 deletes the component.

**Out of scope:** pricing table, live demo chatbot, privacy and terms pages, blog, contact form, newsletter,
analytics, cookie banner, translations, dark mode.

**Open decisions**

1. Is the name "DentalBot" safe to use? Check trademarks and domains before buying a domain
2. Privacy policy and terms: have them written or reviewed by a professional before promoting the page

**After this:** slice 03, RAG Pipeline (`docs/specs/03-rag-pipeline.md`, draft for review).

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
