# QuickCover Insurance — Heritage Evergreen & Terracotta Redesign & Full-Stack Ledger

> **Updated:** 2026-12-30

## 1. Progress & Coverage Ledger
| Metric | Observed Count / Status |
| --- | --- |
| **Canonical Routes in `src/App.tsx`** | `30` distinct route handlers (public `#/`, `#/insurance`, `#/insurance/{motor,car,bike,health,life,travel,home,business}`, `#/claims`, `#/claims/track`, `#/calculators`, `#/resources`, `#/resources/glossary`, `#/about`, `#/contact`, `#/faq`, `#/grievance`, `#/privacy`, `#/terms`, `#/utilities`, `#/not-found`; workflows `#/quote`, `#/quote/results`, `#/proposal/:id`, `#/payment/:id`, `#/policy/:id`, `#/renewals`; auth `#/login`, `#/register`, `#/verify-otp`, `#/forgot-password`, `#/account/recovery`; portals `#/portal`, `#/customer/*`, `#/admin`, `#/employee`, `#/agent`) |
| **Legacy Redirects** | `#/products` → `#/insurance`, `#/products/:slug` → `#/insurance/:slug`, `#/404` → `#/not-found` (history-replaced) |
| **Design System Theme Coverage** | **100% unified Heritage Evergreen & Terracotta** across Public Site + Customer Portal + Admin Console + Employee Portal + Agent Portal via `useUiStore()` — core palette `#072B1C` (Evergreen), `#AA5B28` (Warm Terracotta Copper), `#DA6119` (Vivid Flame Tangerine), soft `#FDF2EC`, tint `#F9DAC9`, subtle `#FFF9F6`; light bg `#F7F8F5`, surface `#FFFFFF`, secondary `#EEF2ED`, tertiary `#E3E9E2`, text `#072B1C`/`#2D463B`/`#536B5F`, border `#DBE3DA`; dark bg `#041910`, surface `#072B1C`, `#0C3825`/`#114730`, text `#F5F7F4`/`#C6D6CD`/`#8EA99B`, border `#17523A`, accent `#DA6119`; semantic success `#158059`, warning `#AA5B28`, danger `#C43B46`, info `#2D6F8E`. Plus Jakarta Sans display, Inter body, IBM Plex Mono technical (tabular numerals, slashed zero), 8pt spacing, 10/16/24/32px radii, 48–56px single-line buttons, soft Evergreen & Copper tinted shadows |
| **Global Shell & Footer** | `src/components/AppShell.tsx` — sticky header, keyboard-accessible Insurance mega menu (`aria-current="page"` on active item), mobile drawer, `Skip to main content` link, theme & accessibility controls, cookie notice focus restoration, exact four-column footer (`Insurance`, `Support`, `Company`, `Resources`) |
| **Motion Architecture** | GSAP 3 + `ScrollTrigger` (`useHomeGsapChoreography`, `ScrollProgressBar`, `MagneticWrap`, `SpotlightCard`) + lazy Cobalt GLSL sculptural hero (`WebGLHeroCanvas.tsx`) with reduced-motion/CSS fallback + `ShieldScene` (`IntersectionObserver` offscreen pause) + 10 reusable Framer Motion primitives + circular View Transitions dark-mode wipe + verified-metrics-only odometer + toast stack + checkmark draw / drag lift / carousel depth |
| **UI Kit** | `src/components/ui/` (buttons, forms, cards, feedback, data display, navigation, focus-trapped `Modal`/`Drawer`, content primitives); dead legacy modal exports removed (`FeatureModal`, `ReviewModal`, `ReportModal`, `ArticleModal`) |
| **SEO & Accessibility** | Unique per-route metadata, canonical URLs, `robots` directives, JSON-LD graph, `public/sitemap.xml` (22 public routes), `public/robots.txt`, `public/og-cover.png` (1200×630 Electric Cobalt), `public/manifest.webmanifest`; private portals and 404 use `noindex, nofollow` with empty JSON-LD graph; WCAG 2.2 AA contrast, focus rings, reduced motion |
| **Backend API Surface** | `25` NestJS modules, `146` OpenAPI `3.0.0` paths, `55` Prisma models (`quickcover_db`), plus 2 additive unguarded public endpoints in `backend/src/modules/public/public.module.ts` |

## 2. Repaired Connections & Security Fixes
1. **Real OTP Login in `LoginModal` ([Modals.tsx](file:///d:/work/insurance/src/components/Modals.tsx)):** Replaced client-side `Math.random()` OTP with `/api/v1/auth/otp/request` + `/api/v1/auth/otp/verify` via `quickcoverApi`, propagating the returned JWT `accessToken` into `App.tsx` in-memory `customerToken`; added `closeLabel="Close quote modal"` and escaped printable policy schedule fields via `escapeHtml()`.
2. **Unguarded Public Contact Endpoint (`POST /api/v1/support/contact`):** Class-guarded `SupportController` untouched. New `PublicSupportController` validates fullName/email/mobile/subject/message/consent via `class-validator`, rejects honeypot `website`, persists a `SupportTicket` in PostgreSQL, returns `{ ticketRef, emailStatus }`, and sends email via Resend only when `RESEND_API_KEY` is configured (otherwise `emailStatus: 'NOT_CONFIGURED'`). Rate limit: `5 requests / 10 min / IP` (429 with `retryAfterSeconds`).
3. **Unguarded Public Claim Tracking (`POST /api/v1/claims/track`):** New `PublicClaimsController` resolves `Claim → Customer → User.phone`, returns only safe status/label/timeline/pendingDocuments/supportContact fields. Unknown `claimRef` and registered-mobile mismatch return an identical generic 404 (no customer enumeration). Rate limit: `10 requests / 10 min / IP` (429 with `retryAfterSeconds`).
4. **Customer Portal Live Sync ([CustomerPortalApp.tsx](file:///d:/work/insurance/src/customer/pages/CustomerPortalApp.tsx), [AuthPages.tsx](file:///d:/work/insurance/src/customer/pages/AuthPages.tsx)):** Wired `accessToken` from `CustomerAuthPage` & `LoginModal` into `CustomerPortalApp` (`customerApi.getDashboard` & `customerApi.listSessions`).
5. **Staff Auth Gates ([StaffAuthGate.tsx](file:///d:/work/insurance/src/components/StaffAuthGate.tsx), [App.tsx](file:///d:/work/insurance/src/App.tsx)):** `#/admin`, `#/employee`, `#/agent` render role-aware sign-in screens until authenticated; `#/portal` renders `"Sign in to Customer Portal"` when signed out.
6. **Unified Portal Theme State:** Replaced disconnected local `useState(false)` toggles with shared `useUiStore()` (`theme`, `toggleTheme`) + circular View Transitions wipe.
7. **Admin Portal Live Employee Roster ([AdminControlCenter.tsx](file:///d:/work/insurance/src/admin/AdminControlCenter.tsx)):** Syncs `adminApi.listEmployees(accessToken)` alongside dashboard metrics, integration flags, and audit logs.
8. **Quote Studio Renewals Chip ([QuoteStudio.tsx](file:///d:/work/insurance/src/components/home/QuoteStudio.tsx)):** `handleTabChange` accepts `'renewals'` so the Renew Policy chip renders the renewal request form; `ProductTabId` includes `'renewals'`; draft key `quickcover.quote-draft.v1`.
9. **OTP Route Alignment ([apiClient.ts](file:///d:/work/insurance/src/lib/apiClient.ts)):** Standardized onto `/auth/otp/request` and `/auth/otp/verify`.
10. **Error Toast Persistence ([uiStore.ts](file:///d:/work/insurance/src/lib/uiStore.ts)):** Critical error toasts persist until manually dismissed.
11. **Offscreen WebGL Pause & Single-Accent Lighting ([ShieldScene.tsx](file:///d:/work/insurance/src/components/three/ShieldScene.tsx)):** Pauses Three.js `frameloop` when scrolled outside viewport (`IntersectionObserver`) and removed off-hue blue point light.
12. **Genuine Accessibility Repairs:** `CookieConsent.dismiss` restores focus to `a[href="#main"]`; MegaMenu trigger sets `aria-current="page"` when active; elevated Cobalt-on-dark foreground contrast (`#DADAFF`) and `--color-muted: #696976` to meet WCAG 2.2 AA.
13. **Legitimate Dead Code Removal:** 15 unused legacy files retired (including `HeroShieldVisual.tsx`, `SuccessAnimation.tsx`, `ProductsPage.tsx`, `ProductDetailPage.tsx`, `PortalPage.tsx`, `AdminPage.tsx`, `EmployeePage.tsx`, `AgentPage.tsx`) plus `e2e/_explore.spec.ts`; `backend/.env.example` reconciled with `EMAIL_FROM` alongside `RESEND_FROM_EMAIL`.

## 3. Live End-to-End Backend Verification (PostgreSQL 16)
| Scenario | Observed Result |
| --- | --- |
| `POST /api/v1/support/contact` with `{}` | `400` class-validator error array |
| `POST /api/v1/support/contact` valid payload | `201 { ticketRef: "QC-2026-...", emailStatus: "NOT_CONFIGURED" }`, `SupportTicket` persisted |
| `POST /api/v1/support/contact` with honeypot `website` | Ignored/safe; 6th request from same IP → `429` with `retryAfterSeconds` |
| `POST /api/v1/claims/track` with `{}` | `400` validation error |
| `POST /api/v1/claims/track` unknown ref | `404` generic message, identical to wrong-mobile response |
| `POST /api/v1/claims/track` seeded claim + wrong mobile | `404` generic message (no disclosure) |
| `POST /api/v1/claims/track` seeded claim + registered mobile | `200` claimRef, claimType, status, statusLabel, timeline, pendingDocuments, supportContact |
| `POST /api/v1/claims/track` 11th request from same IP | `429` with `retryAfterSeconds` |
| Verification DB records | Removed after test; no seeded customer/claim data left behind |

## 4. Remaining External Launch Blockers (Non-Code)
- Verify real business contact details/address/phone and obtain CIN, IRDAI/intermediary/GRO registration numbers; replace labelled demo placeholders (`support@quickcover.example`, `"Bengaluru, Karnataka, India"`).
- Provision production PostgreSQL and run `npx prisma migrate deploy`; seed authorized staff accounts (`SEED_*`) via secure secrets manager, never committed `.env`.
- Supply live external provider credentials (`INSURER_API_*`, `RAZORPAY_*`, `MSG91_*`, `RESEND_API_KEY`, `EMAIL_FROM`, `WHATSAPP_*`, `API_SETU_*`, private `S3_*` + malware scan, `REDIS_URL`).
- Complete planned NestJS v10 → v12 dependency upgrade (addresses current advisories), TOTP MFA enforcement on privileged routes, IRDAI/legal/CA/DPO sign-off, backup restore drill, and VAPT pen-test.
