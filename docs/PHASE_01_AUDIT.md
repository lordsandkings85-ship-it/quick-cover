# QuickCover Insurance — Phase 1 Audit & UI/UX Foundation Report

**Date:** 2026-12-28
**Scope:** Frontend (`src/`, `index.html`, `vite.config.ts`, `e2e/`) and integration boundaries with `backend/`.
**Method:** Static inspection of every active source file, import-graph analysis, production build, unit tests and Playwright smoke run. No files were deleted or rewritten during the audit.

---

## 1. Existing Architecture Report

### 1.1 Stack (verified from `package.json`, `vite.config.ts`, `backend/package.json`)

| Layer | Technology | State |
|---|---|---|
| UI | React 19 + TypeScript 5.7 (`strict`, `noUnusedLocals`, `noUnusedParameters`) | Active |
| Build | Vite 6 + `@vitejs/plugin-react` + `@tailwindcss/vite` (Tailwind CSS v4) | Active |
| Routing | Custom hash router in `src/App.tsx` (`parseHash`, `SIMPLE_ROUTES`, lazy page chunks) | Active |
| Client state | `App.tsx` state tree + `localStorage` persistence (`src/lib/store.ts`); Zustand `uiStore` for loader/toasts | Active |
| Server state | `@tanstack/react-query` provider mounted in `main.tsx`; `src/lib/queries.ts` + `src/lib/apiClient.ts` exist | Provider mounted, queries unused by pages |
| Forms / validation | `react-hook-form` + `zod` + `@hookform/resolvers` used only in `InfoPages.tsx`; `src/lib/validators.ts` custom parsers used elsewhere | Partially adopted |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` with lazy `ShieldScene` chunk | Active |
| Motion | `framer-motion` (loader, page transitions, toasts) | Active |
| Charts / tables | `recharts`, `@tanstack/react-table` | Active (Admin, Calculators) |
| Icons | `lucide-react` | Active |
| Backend | NestJS + Prisma v6 + PostgreSQL in `backend/` (21 modules, 29 models) | Builds clean; not wired to frontend pages |

### 1.2 Folder structure (current)

```
src/
├─ App.tsx                 # Router, app state orchestration, modals
├─ main.tsx                # QueryClientProvider bootstrap
├─ index.css               # Tailwind v4 @theme tokens + base utilities
├─ components/
│  ├─ AppShell.tsx         # AppHeader + AppFooter (523 lines)
│  ├─ DataTable.tsx        # TanStack table wrapper
│  ├─ Charts.tsx / AdminCharts.tsx / PageHeader.tsx / ErrorBoundary.tsx
│  ├─ Modals.tsx           # Quote, Login, Review, Report, Article modals, QR widget
│  ├─ MediaAndNews.tsx     # Used by AboutPage
│  ├─ three/               # 9-file golden shield loader system
│  └─ (7 legacy modules, see §3.1)
├─ pages/                  # 13 page modules (Home, Products, ProductDetail, Claims,
│                          # Utilities, Calculators, About, Portal, Admin, Employee,
│                          # Agent, InfoPages)
├─ data/                   # insuranceData.ts, extendedFeatures.ts, productCatalogDetails.ts
└─ lib/                    # apiClient, queries, quoteEngine, security, store, translations,
                           # types, uiStore, validators, __tests__/domain.test.ts
```

### 1.3 Routes (all functional today)

- **Public:** `#/`, `#/products`, `#/products/{motor,car,bike,health,life,travel,home,business}`, `#/claims`, `#/utilities`, `#/calculators`, `#/about`, `#/contact`, `#/faq`, `#/grievance`, `#/privacy`, `#/terms`, `#/404`.
- **Portals:** `#/portal` (local sign-in gate), `#/admin`, `#/employee`, `#/agent`.

---

## 2. Current Functionality Report

| Area | Status | Notes |
|---|---|---|
| Global header | Working | Sticky, skip-link, utility strip (portals, free checks, accessibility toggles), language popover (10 translated locales + 4 EN-fallback), login/my-policies, helpline popover, mobile drawer, active state. |
| Global footer | Working | Brand + Pages/Services/Governance columns, 3 accordion guide groups, disclaimer. |
| Homepage | Working | Hero with small 3D shield card + embedded quote studio, bento promos, utilities strip, trust stats, pillars, reviews (filter/read-more/write), hubs, mobile panel, press strip. |
| Quote Studio | Working | 7 tabs (Car/Bike/Health/Commercial/Travel/Home/Renewals), dynamic fields, plate parser hint, mobile validation, consent checkbox, opens `QuoteModal` with calculated plans. No draft save/resume. |
| 3D loader | Working | `GlobalLoader` (7 variants), lazy `ShieldScene`, CSS fallback, WebGL check, mobile + reduced-motion gating, `webglcontextlost` fallback, `DashboardSkeleton`. Triggered by policy draft save (`policy` → `success`). |
| Reviews | Working | Local seed reviews, category filter, expand/collapse, write-review modal persisting locally. |
| Utilities / Calculators / Claims / Products / Product detail / About / Info pages | Working | Verified by Playwright route sweep; no changes required in Phase 1 beyond shared tokens. |
| Portals (Admin/Employee/Agent/Portal) | Working | Local-state prototype flows; TanStack table + Recharts in Admin. |
| Backend | Builds (`tsc -p tsconfig.build.json` exit 0) | Frontend `apiClient`/`queries` not yet consumed by pages. |
| Tests | Green at audit time | Vitest 9/9 pass; Playwright 2/2 pass. Production build passes with chunk-size warnings. |

---

## 3. Issues & Improvement Report

### 3.1 Unused / duplicate components (not imported by the active app)

| File | Approx. size | Status |
|---|---|---|
| `src/components/Navbar.tsx` | 12.9 KB | Unused (superseded by `AppHeader` in `AppShell.tsx`) |
| `src/components/HeroQuoteSection.tsx` | 24 KB | Component unused; imported by `Modals.tsx` only for the `QuoteRequest` type (duplicate of `src/lib/types.ts`) |
| `src/components/PopularFeatures.tsx` | 4.9 KB | Unused |
| `src/components/ProductCatalog.tsx` | 5.1 KB | Unused |
| `src/components/TrustAndReviews.tsx` | 11.4 KB | Unused |
| `src/components/ToolsAndFooter.tsx` | 42.3 KB | Unused |
| `src/components/AppAndClaims.tsx` | 16.9 KB | Unused |

**Recommendation:** keep untouched in Phase 1 (no deletion during audit); remove or migrate into `src/components/ui` after sign-off. Not part of the active bundle (tree-shaken / unimported).

### 3.2 Design system gaps

1. **Tokens incomplete vs. Phase 1 spec:** `index.css` `@theme` defines brand/ink/surface tokens but is missing `warning`, `danger`, `info`, `primary` naming, radius scale (buttons/inputs/dialogs), and shadow tokens. Existing tokens (`--color-surface`, `--color-muted`) diverge from the spec (`surface #FFFFFF`, `muted #64748B`).
2. **Hardcoded values:** ~90% of active components use raw hex classes (`#ffbb00`, `#9a6700`, `#fff9e6`, `bg-slate-900`) instead of tokens. New code must use tokens; broad rewrite of untouched pages is out of Phase 1 scope.
3. **No reusable component library:** buttons, inputs, cards, alerts, badges, dialogs, tabs, pagination, timeline, dropdown, skeleton, empty/error states are re-implemented inline across pages. The Phase 1 library under `src/components/ui/` did not exist.

### 3.3 Navigation / layout gaps vs. Phase 1 spec

1. **Header menu labels** are *Home, Products, Claims, Utilities, Calculators, Transparency* — spec requires **Insurance, Claims, Calculators, Utilities, About Us**.
2. **No mega menu.** No accessible disclosure panel for insurance categories.
3. **Missing header actions:** no **Renew Policy** and **Get Quote** CTAs; **Support** is an icon-only phone popover without a visible label; **Login** exists.
4. **Footer** columns are *Pages / Services / Governance* + accordion guides, internal-jargon description ("UI/UX Pro Max design system and REA-captured architecture"), non-interactive social `<span>`s ("FB", "X"…), contradicting spec columns (**Insurance Products, Company, Resources, Customer Support, Legal**). Copyright says "10 Localized Languages" while header advertises 14.
5. **`Navbar.tsx`** duplicates header logic with stale anchor links (`#protect`, `#quote`) that no longer exist in the DOM.

### 3.4 Homepage gaps vs. Phase 1 spec

| Spec section | Current state | Gap |
|---|---|---|
| Hero (headline, description, Explore Insurance / Calculate Premium CTAs, shield + floating category cards) | Headline is translated "Insurance made simple & transparent"; small `HeroShieldVisual` card under text; no CTA pair | Needs spec headline/description + CTA pair + prominent shield visual with floating category cards |
| Trust metrics | Stats grid with **unlabelled** borrowed business figures ("10 Cr+ Policies Sold", "96.4% Claim Settlement") and hero claims "Live Average • Verified Entries" | Must be clearly labelled demo content (no fabricated verified metrics) |
| Instant Quote Studio | Embedded inside hero right column | Move to dedicated section; add save/resume draft; reuse form primitives |
| Insurance Categories (6 bento cards: Motor, Health, Life, Travel, Home, Business with benefit + Explore) | Only promo bentos + one-line link chips; no Life / Business / Home category cards | Missing |
| How QuickCover Works (5 steps) | Absent | Missing |
| Why QuickCover (6 features) | 3 generic pillars | Missing/incomplete |
| Claims Assistance CTA ("Track Your Claim") | Referenced only as a hub card | Needs dedicated promo |
| Customer Experiences | Present (reviews) but labelled "Live Average • Verified Entries" | Add demo-content disclosure; reuse `ReviewCard` |
| Insurance Learning Hub | Absent | Missing |
| FAQ | Only on `#/faq` page | Missing homepage summary |
| Mobile Experience | Panel shows a decorative fake QR ("Scan App") with no real destination | Replace with honest mobile-web message (no fake QR/app links) |
| Press logos | 5 outlet boxes implying coverage | Not in spec; remove to avoid implying unverified endorsements |

### 3.5 Accessibility findings

**Working:** skip link, `:focus-visible` outline, `lang="en"`, section `aria-label`s, modal `role="dialog"` + Escape handling, reduced-motion CSS, 44 px+ tap targets on most controls, labelled form fields on the home form.

**Gaps found:**
- Header dropdowns (language, accessibility, support) lack outside-click *focus* handling and `aria-controls`; mobile drawer lacks `id`/`aria-controls` linkage.
- No mega menu keyboard behavior exists yet (to be built).
- Footer social placeholders are not links (no accessible names).
- Some homepage tabs use `role="tab"` without a matching `tablist`/`tabpanel` relationship (quote studio tabs → form panel).
- Duplicate `id="home-mob"` exists in mutually exclusive branches only (low risk, still cleaned up by using `useId` in shared inputs).

### 3.6 Performance findings

- Production build warning: chunks > 500 kB — `index` 554 kB, `AdminPage` 543 kB, `ShieldScene` 945 kB (three/drei inside lazy chunk). Route-level lazy loading is already in place; manual vendor chunking will improve caching and quiet the warning.
- 3D is correctly lazy-loaded, desktop-gated, and has CSS fallback.
- Fonts: `display=swap` + preconnect present. Good.

### 3.7 Security / correctness observations (no change required in Phase 1)

- No secrets in frontend; demo disclaimer in footer discloses local-only persistence.
- `Modals.tsx` imports `QuoteRequest` from legacy `HeroQuoteSection.tsx` instead of `src/lib/types.ts` (fix opportunistically).
- Frontend API layer (`apiClient`, `queries`) is dormant until portal pages are wired to the NestJS backend (Phase 4+ scope).

### 3.8 Dependency audit

| Dependency | Used? | Action |
|---|---|---|
| react-hook-form, @hookform/resolvers, zod | Yes — contact form in `InfoPages.tsx` | Keep; adopt in new forms |
| @tanstack/react-query | Provider + unused `queries.ts` | Keep for backend wiring |
| three, @react-three/fiber, @react-three/drei | Yes — loader + hero shield | Keep |
| recharts, @tanstack/react-table | Yes — Admin/Calculators | Keep |
| framer-motion | Yes — loader/toasts/transitions | Keep |
| No unused package.json dependency found | — | No removal needed |

---

## 4. Recommended Folder Structure (target)

```
src/
├─ components/
│  ├─ ui/                  # NEW Phase 1 design-system library
│  │  ├─ Button.tsx        # Button, PrimaryButton, SecondaryButton, OutlineButton, IconButton, LoadingButton
│  │  ├─ Form.tsx          # TextInput, MobileInput, EmailInput, SelectInput, DateInput, CurrencyInput,
│  │  │                    # FileUpload, Checkbox, RadioGroup, FormError
│  │  ├─ Cards.tsx         # BentoCard, FeatureCard, MetricCard, InsuranceProductCard, ReviewCard, QuoteCard
│  │  ├─ Feedback.tsx      # Alert, Toast, ConfirmationDialog, EmptyState, ErrorState, SkeletonLoader
│  │  ├─ DataDisplay.tsx   # StatusBadge, Timeline, ProgressBar, Pagination, Tabs, Dropdown
│  │  ├─ Navigation.tsx    # MegaMenu, MobileNavigation, Breadcrumb
│  │  └─ index.ts          # Barrel exports
│  ├─ home/
│  │  └─ QuoteStudio.tsx   # Extracted quote form (validation + draft save/resume)
│  ├─ AppShell.tsx         # MainNavbar + MegaMenu + Footer (rebuilt on ui primitives)
│  ├─ three/               # Existing loader system (kept)
│  └─ (page-specific components unchanged)
├─ data/
│  ├─ homeContent.ts       # NEW typed homepage content + shared GENERAL_FAQS
│  └─ (existing data files)
├─ pages/                  # unchanged page modules (HomePage redesigned)
├─ lib/                    # unchanged + updated translations
└─ index.css               # Complete design tokens (@theme) + base utilities
docs/PHASE_01_AUDIT.md     # This report
```

---

## 5. Implementation Plan (executed in Phase 1)

1. **Design tokens** — expand `src/index.css` `@theme` to the full Phase 1 palette, radius scale, shadows, typography and spacing conventions; keep legacy token aliases for compatibility.
2. **Component library** — implement every component named in the Phase 1 brief under `src/components/ui/` with typed APIs, token-based styling, keyboard support and ARIA semantics; add barrel export.
3. **Translations** — update hero copy in `src/lib/translations.ts` (all 10 localized locales) with the spec headline, description and CTA labels.
4. **Home content model** — add `src/data/homeContent.ts` (6 insurance categories, 5 steps, 6 differentiators, 5 learning-hub entries, 4 clearly-labelled demo metrics, shared FAQs).
5. **Global layout** — rebuild `AppHeader` (Insurance mega menu, spec menu labels, Renew Policy / Support / Login / Get Quote actions, active indicators, accessible mobile drawer) and `AppFooter` (5 spec columns, real links, contact info, social links, consistent language note).
6. **Homepage** — recompose `HomePage` to the Phase 1 section order using the new UI library: Hero (headline, CTAs, shield visual with floating category cards) → Trust metrics (demo-labelled) → Instant Quote Studio (extracted, with draft save/resume) → Explore Insurance bento → How QuickCover Works → Why QuickCover → Claims Assistance → Customer Experiences (demo-labelled) → Learning Hub → FAQ → Mobile Experience (honest, no fake QR).
7. **Build performance** — add explicit vendor `manualChunks` in `vite.config.ts`.
8. **Tests** — update E2E homepage headline assertion; add mobile responsiveness/no-overflow test, mega-menu keyboard test, draft save/resume test and reduced-motion fallback assertion.
9. **Verification** — `tsc -b` + `vite build`, Vitest, Playwright E2E, chunk-size check.

---

## 6. Verification Results

_Verified on 2026-12-28 after all Phase 1 changes, run from `D:\work\insurance`._

### 6.1 Automated checks

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx.cmd tsc -b` | **Pass** — 0 errors (`strict`, `noUnusedLocals`, `noUnusedParameters`) |
| Production build | `npm.cmd run build` | **Pass** — 2,842 modules transformed in ~9 s; no chunk-size warnings |
| Unit tests (Vitest) | `npm.cmd test` | **9/9 passing** |
| E2E (Playwright, Chrome) | `npm.cmd run test:e2e` | **7/7 passing** (~21 s) |
| Backend build | `npm.cmd run build` in `backend/` | **Pass** (backend untouched in Phase 1) |

E2E coverage after Phase 1 (`e2e/smoke.spec.ts`):

1. Route sweep — 17 navigations across public, product detail, info/legal pages, portals and the 404 fallback.
2. Indian vehicle plate validation (`KA04DK8337`) → quote modal showing `Comprehensive Plan`.
3. All Phase 1 homepage section headings render; "Calculate Premium" scrolls to `#quote-studio`; header **Get Quote** and **Renew Policy** return to `#/` and target the Quote Studio (Renewals tab selected).
4. Insurance mega menu keyboard flow (Enter opens, ArrowDown focuses first link, Escape closes and restores focus) + click-through to `#/products/health`.
5. Quote draft save → reload → "Resume draft" restores registration number and mobile number.
6. 375 px viewport: zero horizontal overflow, drawer opens, navigates to Claims and closes.
7. `prefers-reduced-motion`: hero visual present, floating-card animation duration < 0.05 s, zero console/page errors.

### 6.2 Build output (chunking)

| Chunk | Raw | Gzip | When loaded |
|---|---:|---:|---|
| `index-*.js` (app shell, router, modals) | 139.44 kB | 45.04 kB | Entry |
| `vendor-react-*.js` | 226.13 kB | 70.39 kB | Entry |
| `vendor-motion-*.js` | 159.91 kB | 56.38 kB | Entry (loader, page transition, toasts) |
| `vendor-icons-*.js` | 44.32 kB | 8.59 kB | Shared |
| `HomePage-*.js` | 42.86 kB | 11.88 kB | Lazy route (`/`) |
| `homeContent-*.js` | 5.81 kB | 2.47 kB | Shared lazy data |
| `ShieldScene-*.js` | 4.53 kB | 1.74 kB | Lazy, only when 3D hero/loader requests it |
| `vendor-three-*.js` (three + drei + R3F) | 941.47 kB | 252.15 kB | Lazy, desktop WebGL only (same request as `ShieldScene`) |
| `vendor-charts-*.js` (recharts + d3) | 454.57 kB | 130.62 kB | Lazy route charts (Admin/Calculators/Agent) |
| `vendor-forms-*.js` (zod, react-hook-form) | 123.99 kB | 38.57 kB | Lazy (InfoPages) |
| `vendor-tanstack-*.js` | 80.77 kB | 22.36 kB | Lazy tables |
| `AdminPage-*.js` | 32.81 kB | 7.93 kB | Lazy route (`/admin`) |
| `index-*.css` | 87.68 kB | 14.65 kB | Entry |

- Explicit `manualChunks` in `vite.config.ts` replaced the previous >500 kB warnings (`index` 554 kB, `AdminPage` 543 kB, `ShieldScene` 945 kB). `AdminPage` is now 32.8 kB of app code and `ShieldScene` 4.5 kB; three/drei live together in the lazy `vendor-three` chunk.
- `chunkSizeWarningLimit` was raised to 1,100 kB specifically for the lazy `vendor-three` chunk (941 kB raw / 252 kB gzip); it is not part of the initial route and is fetched only on desktop devices with WebGL and no reduced-motion preference.
- Approximate initial homepage JS: entry chunks 525 kB raw (~172 kB gzip) plus the lazy `HomePage` chunk 42.9 kB (~11.9 kB gzip).

### 6.3 Responsive / layout verification

- Automated overflow scan at **320, 360, 375, 390, 414, 768 and 1024 px**: `document.documentElement.scrollWidth === document.body.scrollWidth === viewport width` with no unclipped overflowing elements.
- 1440 px and 1024 px header: all five primary nav items and actions fit on one row. Mega menu panel measured 860 px wide, centered in the header (x = 290–1150 at 1440; x = 82–942 at 1024).
- Below `lg`, primary nav collapses into the mobile drawer (`min-h-12` items, scrollable to `100dvh`), closing on navigation; Escape closes it and restores focus to the trigger. Renew Policy / Support / Get Quote actions remain reachable at every width (icons with `aria-label`/`title` between 1024–1279 px, labels shown ≥1280 px and in the drawer).
- Footer collapses 1 → 2 → 3 → 5 columns; long email link wraps at 320–360 px.
- Screenshot review at 1440, 1024, 375 and 320 px covered: hero + 3D/CSS shield visual, mega menu, Support dropdown, Quote Studio, insurance categories, how-it-works, why QuickCover, claims banner, reviews, learning hub, FAQ, mobile experience, footer and language popover.

### 6.4 Accessibility verification

- **Focus:** 3 px navy `:focus-visible` outline with 2 px offset; mega menu and dropdowns restore focus on Escape; Tabs and MegaMenu support Arrow keys, Home and End; dialogs close on Escape.
- **Contrast:** gold text on light surfaces moved from `primary-hover` (≈2.1:1) to `brand-deep` `#9A6700` (≈4.85:1 on white / ≈4.64:1 on `#F8FAFC`); semantic badge/status text uses text-safe tokens (`success-text #047857`, `warning-text #B45309`, `danger-text #B91C1C`, `info-text #0369A1`) for ≥4.5:1 at 11–12 px. Primary buttons pair navy text on `#FFBB00` (≈10:1).
- **Targets:** nav/action/icon buttons are ≥44 px (`h-11` / `min-h-11` / `h-12`); range sliders have a 24 px hit area with a 20 px thumb and 6 px visual track; filter chips and FAQ summaries are ≥44 px.
- **Reduced motion:** `html { scroll-behavior: auto }` plus 0.01 ms animation/transition override; the hero swaps 3D for the CSS shield fallback; scroll helpers use `behavior: 'auto'`; Back-to-top respects the preference.
- **Semantics:** skip link to `#main`, single `h1` per page, labelled nav landmarks, `aria-current`, `aria-expanded`/`aria-controls`, `role="tablist"`/`tab`/`tabpanel` with `aria-selected`, native `<details>/<summary>` FAQ, labelled form controls with `aria-describedby` hints and `role="alert"` errors, live status regions for draft save/resume.
- **Honest content:** trust metrics carry the visible "Illustrative demo figures" badge and a disclaimer; reviews state they are sample entries, not verified testimonials; the mobile section describes the responsive web app instead of advertising a non-existent native app.

### 6.5 Fixes made during verification

- **Mega menu clipping:** panel was centered on the first nav trigger and cut off on the left; it now positions against the `relative` header bar (`AppShell.tsx` + `Navigation.tsx`).
- **Fake QR widget removed:** the global floating "QuickCover App — Scan to open on mobile" QR (not a real QR, overlapped content on mobile) was replaced by `BackToTopButton` in `Modals.tsx` (appears after 640 px scroll, reduced-motion aware).
- **Favicon 404:** added an inline SVG favicon in `index.html`; desktop and mobile console logs are now clean.
- **320–360 px overflow:** footer `support@quickcover.example` link now wraps (`break-all`); ranges from 320 px to 1024 px report no overflow.
- **Hero visual pill:** "6 categories" pill no longer wraps onto two lines on narrow screens.
- **`QuoteRequest` import:** `Modals.tsx` now imports the type from `src/lib/types.ts` instead of the unused legacy `HeroQuoteSection.tsx`.

### 6.6 Notes, limits and follow-ups

- Legacy pages outside the homepage / header / footer still use raw slate/hex utility classes; they were intentionally left untouched in Phase 1 (shared tokens and shell apply automatically).
- Unused legacy components listed in §3.1 remain in the repository (no files deleted).
- Quote previews remain local indicative estimates; policy issuance, local persistence and the existing `handleIssuePolicy` loader trigger are unchanged.
- Footer social links point to platform homepages and contact email uses the `quickcover.example` domain until real brand accounts exist; the help-centre helpline remains a labelled placeholder.
- Demo trust metrics and seeded reviews must be replaced with audited values before launch.
- **Phase 2 has not been started** (Phase 1 gate: build + acceptance checks pass).
