# QuickCover Insurance Platform

> Electric Cobalt redesign — a full-stack digital insurance platform blueprint built with **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Three.js / R3F + Framer Motion + GSAP/ScrollTrigger + Recharts + TanStack Query/Table + Zustand + Zod** on the frontend, and **NestJS + Prisma v6 + PostgreSQL** on the backend.

## Architecture Overview

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React, GSAP 3 + ScrollTrigger, Framer Motion, Three.js / React Three Fiber, Recharts, TanStack Query & Table, Zustand, React Hook Form + Zod |
| Backend | NestJS, TypeScript, Prisma ORM v6, PostgreSQL, class-validator, Helmet, Swagger OpenAPI (`/api/docs`) |
| Testing | Vitest (75 unit tests) + Playwright (19 browser E2E tests) |

### Canonical Routes (Hash-based routing for static host compatibility)

- **Public:** `#/`, `#/insurance`, `#/insurance/{motor,car,bike,health,life,travel,home,business}`, `#/claims`, `#/claims/track`, `#/calculators`, `#/resources`, `#/resources/glossary`, `#/about`, `#/contact`, `#/faq`, `#/grievance`, `#/privacy`, `#/terms`, `#/utilities`, `#/not-found`.
- **Legacy aliases:** `#/products` → `#/insurance`, `#/products/:slug` → `#/insurance/:slug`, `#/404` → `#/not-found` (history-replaced).
- **Portals:** `#/portal` (Customer Portal), `#/admin` (Admin Console), `#/employee` (Employee Workspace), `#/agent` (POSP Agent Pipeline & Commission Statement). Private portals render sign-in gates when signed out and carry `noindex, nofollow`.

## Quick Start (Frontend)

```powershell
npm.cmd install
npm.cmd run dev            # http://localhost:5173
npm.cmd test               # Vitest unit tests
npm.cmd run build          # tsc -b && vite build -> dist/
npm.cmd run test:e2e       # Playwright (serves dist/ on 127.0.0.1:4181)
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
- Unguarded public endpoints (rate-limited, no customer data leakage):
  - `POST /api/v1/support/contact` — 5 requests / 10 min / IP, honeypot, Prisma `SupportTicket` persistence, optional Resend email.
  - `POST /api/v1/claims/track` — 10 requests / 10 min / IP, identical generic 404 for unknown reference and registered-mobile mismatch.

### Environment Variables

Frontend (`/.env.local`, optional — defaults to `http://localhost:4000/api/v1`):

```env
VITE_API_URL=http://localhost:4000/api/v1
VITE_SITE_ORIGIN=https://quickcover.example
```

Backend (`backend/.env`): `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `PORT`, `FRONTEND_ORIGIN`, `RESEND_API_KEY`, `EMAIL_FROM` (used by `src/common/email.ts`), `RESEND_FROM_EMAIL` (used by the communication adapter), `SUPPORT_INBOX_EMAIL`, `MSG91_AUTH_KEY`, `RAZORPAY_*`, `SEED_*`.

## Electric Cobalt Design System

- **Tokens:** `src/index.css` (`@theme`) — single dominant accent `#5655E8` (hover `#4544CF`, pressed `#3938B5`, soft `#EEEEFF`, tint `#DADAFF`, subtle `#F7F7FF`), light bg `#F7F7F9`, surface `#FFFFFF`, secondary `#F0F0F4`, tertiary `#E9E9F0`, text `#17171D` / `#575763` / `#696976`, border `#E5E5EB`; dark bg `#101014`, surface `#18181F`, `#20202A` / `#292936`, text `#F5F5FA` / `#C1C1CE` / `#9393A3`, border `#30303B`, accent `#7776FF`; semantic success `#159B72`, warning `#C88927`, danger `#D64A55`, info `#397EC4`.
- **Typography:** Plus Jakarta Sans (display), Inter (body), IBM Plex Mono (technical IDs with slashed zero, tabular numerals on financial values).
- **Component kit:** `src/components/ui/` — buttons, forms, cards, feedback, data display, navigation, overlays (focus-trapped `Modal`/`Drawer`), content primitives, exported from `src/components/ui/index.ts`.
- **Global shell:** `src/components/AppShell.tsx` — sticky header, Insurance mega menu with keyboard support, mobile drawer, theme/accessibility controls, exact four-column footer (`Insurance`, `Support`, `Company`, `Resources`), skip link, cookie notice.
- **Motion & 3D:** GSAP + ScrollTrigger choreography (`src/components/motion/GsapMotion.tsx`), lazy Cobalt WebGL sculptural hero (`src/components/three/WebGLHeroCanvas.tsx`) with reduced-motion/CSS fallback, circular View Transitions theme wipe, verified-metrics-only odometer, toast stack.
- **SEO:** Unique per-route metadata, canonicals, JSON-LD graph, `public/sitemap.xml` (22 public routes), `public/robots.txt`, `public/og-cover.png` (1200×630 Electric Cobalt), `public/manifest.webmanifest`.

## Documentation

- [`docs/REDESIGN_CONNECTION_AUDIT.md`](docs/REDESIGN_CONNECTION_AUDIT.md) — Electric Cobalt coverage, repaired connections and security ledger.
- [`docs/REDESIGN_FINAL_REPORT.md`](docs/REDESIGN_FINAL_REPORT.md) — final verification results, test matrix, trade-offs and launch blockers.
- [`docs/PHASE_01_AUDIT.md`](docs/PHASE_01_AUDIT.md) — original architecture audit (historical).

## Known External Integration Requirements & Disclosures

This repository is an **engineering platform blueprint**, not legal authorization to sell or underwrite insurance. Contact details (`support@quickcover.example`, `Bengaluru, Karnataka, India`) are labelled demo/pre-launch placeholders; no CIN, IRDAI/intermediary/GRO numbers, insurer partnerships or reviews are fabricated. All regulated actions require authorized entities and live credentials:

| Integration | Status in Repo | Required Before Production |
| --- | --- | --- |
| **PostgreSQL Database** | 29 Prisma models & live migrations | Provision production Postgres & run `prisma migrate deploy` |
| **Razorpay Payments** | HMAC-SHA256 signature & webhook verification implemented | Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and wire live Orders HTTP call |
| **SMS OTP / WhatsApp** | Rate-limited hashed OTP challenges in DB | Add `MSG91_AUTH_KEY` / WhatsApp Business API credentials |
| **Email Notifications** | Resend `fetch` adapter used by public contact endpoint | Add `RESEND_API_KEY` and verified `EMAIL_FROM` domain |
| **File Storage** | Document module schema ready | Connect private S3-compatible bucket (signed URLs) |
| **Insurer Quoting / Issuance** | Estimate-only sandbox rating separated from UI | Integrate IRDAI-authorized insurer APIs; never mark policies issued without insurer confirmation |
| **VAHAN / Parivahan / PAN / PIN** | Local format & code parsing only | Integrate authorized Parivahan / API Setu / DigiLocker with user consent |
| **Compliance & Taxes** | Disclaimers & tax notes present | Verify IRDAI licensing, DPDPA privacy policy, and product-specific GST rules with legal/tax counsel |

## Deployment & Rollback Notes

- **Frontend:** Deploy `dist/` to Vercel/Netlify/Cloudflare Pages. Hash routing needs no history fallback; configure `VITE_SITE_ORIGIN` to the real public origin so canonicals, sitemap and OG URLs match.
- **Backend:** Build with `npm.cmd --prefix backend run build`, run `npx prisma migrate deploy`, probe `GET /api/v1/health`, and configure CORS (`FRONTEND_ORIGIN`) strictly to your production domain.
- **Rollback:** Keep immutable build artifacts and database snapshots before every migration. Revert app deployment first; roll back schema only via forward-safe compensating migrations.
