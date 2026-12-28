# Current feature

<!-- Feature name and short description   -->

## Status

<!--  Not Started | In Progress | Completed
-->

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
