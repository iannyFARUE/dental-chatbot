# Spec — Landing Page

**Status:** Done
**Last updated:** 2027-01-01
**Depends on:** 01-auth (sign-up and login)
**Blocks:** Nothing. Can be built before or after Slice 3.

---

## Goal

Replace the placeholder at `/`, which shows only the product name. A dental clinic owner who lands
there should understand within a few seconds what DentalBot does, trust it, and create an account.

**One goal per visitor:** create an account. Every section leads to that button.

---

## Audience

Clinic owners and practice managers in the US. They're busy, not technical, and wary of AI saying the
wrong thing to a patient. Write for them: no "RAG", "embeddings", "LLM" or "vector".

---

## Rules

1. **Only claim what's true today.** Answers arrive with Slice 3 and the website widget with Slice 4, so
   until then the page carries an early access note (see [Early access](#early-access)).
2. **Nothing invented.** No made-up testimonials, clinic logos, customer counts or statistics.
   The example conversation is labelled as an example.
3. **No compliance claims.** Don't write "HIPAA compliant", "secure" badges or similar until there has been
   legal advice (see Open Decisions in `03-rag-pipeline.md`).
4. **No promises the AI can't keep.** Say "answers from your documents" and "says so when it doesn't know".
   Never "always accurate" or "never wrong".
5. **No booking claims.** The chatbot explains how to book. It doesn't make appointments.
6. **The name comes from `APP_NAME`.** Never hardcode it in a component.

---

## Page Structure

One page, top to bottom. The copy below is the first draft, ready to use.

### 1. Header

- Logo (the `Sparkles` mark used on the auth pages, plus `APP_NAME`), linking to `/`
- Links: **How it works** (`#how-it-works`), **Safety** (`#safety`), **FAQ** (`#faq`). Hidden on mobile
- **Log in** (`/auth/login`) and **Create free account** (`/auth/signup`), on every screen size
- Stays at the top while scrolling

Signed-in visitors need no special handling: `proxy.ts` already sends `/auth/login` and `/auth/signup`
to `/dashboard`. Don't read the session here, so the page stays static and fast.

### 2. Hero

> **Your patients' questions, answered day and night**
>
> DentalBot is an AI chatbot for your clinic's website. Upload your FAQs, policies and price list, and
> it answers patients from your own documents.
>
> **[Create free account]** &nbsp; [See how it works]
>
> Free to start. No credit card needed.

Beside the text (below it on mobile): an example chat window, built in HTML and not as an image.

> **Example conversation**
>
> Patient: Do you accept Delta Dental?
> Bot: Yes, we accept Delta Dental PPO plans. Bring your insurance card to your first visit.
> *From insurance.pdf*
>
> Patient: Are you open on Saturdays?
> Bot: Yes, from 9 am to 1 pm.
> *From opening-hours.pdf*

The conversation doesn't animate. It's the visitor's first look at the product, so it must be readable immediately.

### 3. The problem

> **The same questions, all day long**
>
> Opening hours. Insurance. Prices. Emergency appointments. The answers are already in your documents,
> but patients can't find them, so they call, and your front desk answers the same questions again.

### 4. How it works (`#how-it-works`)

> **Set up in three steps**
>
> 1. **Upload your documents.** FAQs, service menus and policies, as PDF, Word or text files.
> 2. **Try it yourself.** Ask the questions your patients ask, and see which document each answer came from.
> 3. **Add it to your website.** Copy one line of code, or send it to whoever manages your site.

Step 2 arrives with Slice 3 and step 3 with Slice 4.

### 5. What you get

Four cards, each with a `lucide-react` icon:

| Title                  | Text                                                                           |
| ---------------------- | ------------------------------------------------------------------------------ |
| Answers after hours    | Patients get answers in the evening and at weekends, when nobody can pick up.  |
| Based on your documents | It uses what you upload. Change a document, and the answers change with it.   |
| Speaks their language  | Patients can ask in English, Spanish or French.                                |
| Made for your team     | Invite your front desk, so everyone can keep the documents up to date.          |

### 6. Safety (`#safety`)

The most important section for this audience.

> **Careful where it matters**
>
> - **It doesn't guess.** If your documents don't have the answer, it says so and suggests calling your clinic.
> - **It doesn't give medical advice.** No diagnoses and no medication advice.
> - **It takes emergencies seriously.** It tells patients when to call 911 or go to the emergency room.
> - **Your documents stay yours.** Each clinic's files are kept separate from every other clinic's.

These describe Slice 3 behaviour, and its quality check must pass before the early access note is removed.

### 7. FAQ (`#faq`)

Native `<details>` elements, so it works without JavaScript.

| Question                                 | Answer                                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Do I need technical skills?              | No. If you can attach a file to an email, you can set it up.                                              |
| What files can I upload?                 | PDF, Word (DOCX) and text files, up to 10 MB each. Scanned pages without real text aren't supported yet. |
| What if it doesn't know the answer?      | It says so, and suggests contacting your clinic.                                                          |
| Can it book appointments?                | Not yet. It can tell patients how to book with you.                                                       |
| Will it replace my front desk?           | No. It handles the repeat questions, so your team has more time for the patients in front of them.         |
| How much does it cost?                   | It's free to start. Paid plans for larger clinics are coming.                                              |

### 8. Final call to action

> **Give your front desk a break**
>
> **[Create free account]**

Dark background (`slate-900`, as in the sidebar).

### 9. Footer

Logo, © and the current year, **Log in**, **Create free account**, and links to Privacy and Terms once
those pages exist. No links to pages that don't exist.

### Early access

Until Slice 4 is live, show this above the hero heading:

> **Early access** · The chatbot itself is coming soon. Create your account and upload your documents now,
> so you're ready on day one.

Once Slice 3 is live, change it to: "Try your chatbot today. Adding it to your website is coming soon."

Keep the text in one component, `EarlyAccessNote`. Slice 4 deletes it. Removing it is part of Slice 4's
definition of done.

---

## Design

- Same tokens as the dashboard: indigo-600 accent, slate-50 and white backgrounds, Inter. No new colours
- Calm and professional, like Linear or Stripe. No stock photos, no cartoon teeth, no gradients behind text
- Plenty of space: at most `max-w-6xl` wide, and body text no wider than `max-w-2xl`
- One main button style for **Create free account** everywhere. Everything else is secondary

| Screen            | Layout                                                                   |
| ----------------- | ------------------------------------------------------------------------ |
| Mobile (from 360px) | One column. Example chat under the hero text. Header links hidden       |
| Tablet            | Cards in 2 columns, steps in 3                                           |
| Desktop           | Hero in 2 columns, cards in 4                                            |

---

## Technical Notes

- **Static.** Server Components only, no `"use client"`, no data fetching, no cookies. `next build` must
  show `/` as `○ (Static)`.
- **Components** in `components/landing/`: `LandingHeader`, `Hero`, `ExampleChat`, `Problem`, `HowItWorks`,
  `Features`, `Safety`, `Faq`, `FinalCta`, `LandingFooter`, `EarlyAccessNote`. `app/page.tsx` only arranges them.
- **Shared logo.** The logo markup is currently inline in `app/auth/layout.tsx`. Move it to
  `components/common/Logo.tsx` and use it in both places.
- **Footer year.** Cache Components rejects reading the current time during prerendering. Check the installed
  Next.js docs for the supported way, for example a small `"use cache"` component.
- **Smooth scrolling** to sections only when the visitor hasn't asked for reduced motion. Give sections a
  scroll margin, so the fixed header doesn't cover headings.
- **No new packages.**

### Search engines and link previews

- Page title: `DentalBot: AI chatbot for dental clinics`, built from `APP_NAME`
- Description: "An AI chatbot for your dental clinic's website. It answers patients' questions from your own
  documents, day and night."
- **Replace the description in `app/layout.tsx`.** It currently promises "appointments and oral care
  advice", which the product doesn't do and our safety rules forbid.
- `metadataBase` from `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets automatically, or
  `http://localhost:3000` if it's missing. Share the value through a `SITE_URL` constant in `lib/constants.ts`
- `app/opengraph-image.tsx`, 1200 × 630: logo and headline
- `app/sitemap.ts` with `/` only, and `app/robots.ts` blocking `/dashboard` and `/auth`
- Replace the default Next.js `favicon.ico` with the product mark

---

## Acceptance Criteria

### Content

- [x] A visitor can tell what the product is and who it's for without scrolling, on a phone and a laptop
- [x] Every claim is true today or covered by the early access note
- [x] No invented testimonials, numbers, logos or compliance claims
- [x] Every link works. There are no `#` placeholders

### Behaviour

- [x] **Create free account** opens sign-up, and **Log in** opens login
- [x] A signed-in visitor clicking either one lands on the dashboard
- [x] Header links scroll to the right section, with its heading visible
- [x] The page and FAQ work with JavaScript turned off

### Quality

The two unchecked items need the deployed site, so check them after the merge.

- [x] No sideways scrolling at 360px, 768px and 1280px
- [x] One `h1`, headings in order, full keyboard use and visible focus
- [x] Text contrast of at least 4.5:1, including on the dark section
- [ ] Lighthouse on the deployed page: 95+ for Performance, Accessibility, Best Practices and SEO
- [ ] Sharing the link shows the title, description and image
- [x] `/` is static in the build output. `npm run lint` and `npm run build` pass

---

## Out of Scope

- Pricing table. Plan limits aren't final until Slice 5, which adds it
- A live demo chatbot. Possible after Slice 4, using our own widget
- Privacy policy and terms pages (see Open Decisions)
- Blog, contact form, newsletter, analytics, cookie banner, translations, dark mode

---

## Open Decisions

| #   | Decision                                                                                                     | Proposed                                                                                  | Needed by                       |
| --- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------- |
| 1   | **Is the name safe to use?** Hyperleap AI lists a dental assistant also called DentalBot, and DentaBot and DentBot sell similar products | Check trademarks and domains before spending money on the name. `APP_NAME` keeps a change cheap | Before buying a domain          |
| 2   | **Privacy policy and terms.** Sign-up already collects names and emails, and patients' messages come later     | Have them written or reviewed by a professional                                           | Before promoting the page       |

---

## Definition of Done

- All acceptance criteria checked off, including on the deployed site
- Live app link in `README.md` points to `/` instead of `/auth/login`
- This spec set to Done, and the roadmap in `project-overview.md` updated
