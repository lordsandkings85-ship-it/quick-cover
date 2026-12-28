# QuickCover Insurance Platform

> Protection made simple. Full-stack digital insurance platform blueprint built with **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Three.js / R3F + Framer Motion + Recharts + TanStack Query/Table + Zustand + Zod** on the frontend, and **NestJS + Prisma v6 + PostgreSQL** on the backend.

## Architecture Overview

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React, Framer Motion, Three.js / React Three Fiber, Recharts, TanStack Query & Table, Zustand, React Hook Form + Zod |
| Backend | NestJS, TypeScript, Prisma ORM v6, PostgreSQL, class-validator, Helmet, Swagger OpenAPI (`/api/docs`) |
| Testing | Vitest (unit tests) + Playwright (E2E browser tests) |

### Key Routes (Hash-based routing for static host compatibility)

- **Public:** `#/`, `#/products`, `#/products/motor`, `#/products/car`, `#/products/bike`, `#/products/health`, `#/products/life`, `#/products/travel`, `#/products/home`, `#/products/business`, `#/claims`, `#/utilities`, `#/calculators`, `#/about`, `#/contact`, `#/faq`, `#/grievance`, `#/privacy`, `#/terms`, and `#/404` fallback.
- **Portals:** `#/portal` (Customer Portal), `#/admin` (19-module Admin Console with Recharts & TanStack Table), `#/employee` (8-role Employee Workspace), `#/agent` (POSP Agent Pipeline & Commission Statement).

## Quick Start (Frontend)

```powershell
# Install dependencies
npm.cmd install

# Run dev server
npm.cmd run dev

# Run unit tests
npm.cmd test

# Production build
npm.cmd run build

# Playwright E2E smoke tests
npm.cmd run test:e2e
```

## Quick Start (Backend — NestJS + PostgreSQL)

> **Prerequisite:** PostgreSQL 16 (via Docker `docker compose up -d` inside `backend/` or a managed instance such as Neon/Supabase/RDS).

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env with your DATABASE_URL, JWT secrets, and provider keys

npm.cmd install
npx.cmd prisma generate
npx.cmd prisma migrate dev --name init
npm.cmd run build
npm.cmd run start:dev
```

- API base URL: `http://localhost:4000/api/v1`
- Health check: `GET /api/v1/health`
- Swagger OpenAPI docs: `http://localhost:4000/api/docs`

### Frontend Environment Variable

Create `.env.local` in the repo root (optional — defaults to `http://localhost:4000/api/v1`):

```env
VITE_API_URL=http://localhost:4000/api/v1
```

## Design System & UI Foundation (Phase 1)

- **Audit & implementation report:** [`docs/PHASE_01_AUDIT.md`](docs/PHASE_01_AUDIT.md) — architecture/functionality audit, gap analysis against the Phase 1 brief, executed plan and verification results.
- **Design tokens:** `src/index.css` (`@theme`) defines the full palette (`primary #FFBB00`, `primary-hover`, `primary-soft`, `primary-tint`, `navy`, `heading`, `body`, `muted`, `background`, `surface`, `border`, semantic `success`/`warning`/`danger`/`info`), Plus Jakarta Sans (display) + IBM Plex Sans (body), radii (`card`, `card-lg`, `button`, `input`, `dialog`), shadows and motion tokens. Legacy aliases are kept for older components.
- **Reusable component library:** `src/components/ui/` — `Button.tsx`, `Form.tsx`, `Cards.tsx`, `Feedback.tsx`, `DataDisplay.tsx`, `Navigation.tsx`, exported from `src/components/ui/index.ts`. Includes all components named in the Phase 1 brief (navbar/footer shells, buttons, form fields, cards, dialogs, toasts, tables, tabs, timeline, pagination, etc.).
- **Global shell:** `src/components/AppShell.tsx` (`MainNavbar`/`AppHeader` with Insurance mega menu, keyboard support and mobile drawer; `Footer`/`AppFooter` with the five required link columns, contact info, social links and legal disclosure).
- **Homepage:** `src/pages/HomePage.tsx` composes the Phase 1 sections with `src/data/homeContent.ts`; the Instant Quote Studio lives in `src/components/home/QuoteStudio.tsx` and supports local draft save/resume.
- **Demo data disclosure:** trust metrics and seeded reviews on the homepage are clearly labelled illustrative/sample content — not verified company performance. Replace them with audited values before launch.

## 3D Golden Shield Loading System

Located in `src/components/three/`:

- `ShieldModel.tsx` — Procedural metallic gold shield geometry (no external `.glb` download required), light sweep, optional calculation rings, document slab, and success checkmark.
- `ParticleField.tsx` — Low-count ambient golden particles.
- `ShieldScene.tsx` — Lazy-loaded R3F `<Canvas>` with `webglcontextlost` recovery.
- `GlobalLoader.tsx` — Supports 7 variants (`initial`, `page`, `quote`, `policy`, `claim`, `success`, `dashboard`) with immediate CSS shield fallback, desktop-only WebGL gating, and `prefers-reduced-motion` support.
- `HeroShieldVisual.tsx` — Homepage hero visual: interactive 3D shield on desktop with floating Motor/Health/Travel/Home category cards; automatic CSS shield fallback on mobile, without WebGL, or with reduced motion.
- `PageTransition.tsx`, `LoaderText.tsx`, `LoaderProgress.tsx`, `SuccessAnimation.tsx`, `ToastContainer.tsx`.

## Known External Integration Requirements & Disclosures

This repository is an **engineering platform blueprint**, not legal authorization to sell or underwrite insurance. All regulated actions require authorized entities and live credentials:

| Integration | Status in Repo | Required Before Production |
| --- | --- | --- |
| **PostgreSQL Database** | Schema (29 models) & Prisma Client ready | Provision Postgres & run `prisma migrate deploy` |
| **Razorpay Payments** | HMAC-SHA256 signature & webhook verification implemented | Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and wire live Orders HTTP call |
| **SMS OTP / WhatsApp** | Rate-limited hashed OTP challenges in DB | Add `MSG91_AUTH_KEY` / Twilio / WhatsApp Business API credentials |
| **Email Notifications** | Notification module checks env configuration | Add `RESEND_API_KEY` or SMTP credentials |
| **File Storage** | Document module schema ready | Connect private S3-compatible bucket (signed URLs) |
| **Insurer Quoting / Issuance** | Estimate-only sandbox rating separated from UI | Integrate IRDAI-authorized insurer APIs; never mark policies issued without insurer confirmation |
| **VAHAN / Parivahan / PAN / PIN** | Local format & code parsing only | Integrate authorized Parivahan / API Setu / DigiLocker with user consent |
| **Compliance & Taxes** | Disclaimers & tax notes present | Verify IRDAI licensing, DPDPA privacy policy, and product-specific GST rules with legal/tax counsel |

## Deployment & Rollback Notes

- **Frontend:** Deploy `dist/` to Vercel/Netlify/Cloudflare Pages. Configure SPA fallback if switching from hash routing to `BrowserRouter`.
- **Backend:** Build with `npm.cmd --prefix backend run build`, run `npx prisma migrate deploy`, probe `GET /api/v1/health`, and configure CORS (`FRONTEND_ORIGIN`) strictly to your production domain.
- **Rollback:** Keep immutable build artifacts and database snapshots before every migration. Revert app deployment first; roll back schema only via forward-safe compensating migrations.
