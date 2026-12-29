# QuickCover Insurance — Phase 9 Security, Compliance, Performance & QA Audit Report

> **Audit date:** 2026-12-28
> **Disclaimer:** This technical audit report is **not legal advice** or regulatory approval. Launch requires review and written sign-off from qualified Indian insurance regulatory counsel and the designated compliance officer.

---

## 1. Threat Model & Key Assets

**Protected Assets:** Customer PII, identity/KYC documents, medical disclosures, insurance policies, Razorpay payment/refund records, claim evidence, employee/agent records, insurer API credentials, privileged administrator sessions.

**Primary Threats & Implemented Controls:**

| Threat | Implemented Technical Control | Status |
| --- | --- | --- |
| Account takeover / OTP abuse | Hashed OTPs, TTL, max attempts, rate limiting, account lockout, session revocation (`AuthModule`) | Implemented (needs live SMS provider) |
| Unauthorized cross-customer access (IDOR) | `where: { customerId }` isolation across `/api/v1/customer/*`, generic `404` on `/api/v1/claims/track`, `agentId` isolation on `/api/v1/agent/*` | Implemented |
| Privilege escalation | Server-side `JwtAuthGuard` + `RolesGuard`, granular permission matrix (`adminRbac.test.ts`), no self-role mutation | Implemented (needs MFA for privileged accounts) |
| Fake payment success / webhook forgery | Server-side Razorpay order creation, `timingSafeEqual` HMAC-SHA256 verification, `rawBody: true`, `WebhookEvent` deduplication | Implemented (needs live keys) |
| Malicious file uploads & path traversal | Magic-byte header check (`detectAllowedFileSignature`), randomized S3 keys (`sanitizeStorageKey`), 5 MB client cap | Implemented (needs live AV scan + S3 bucket) |
| XSS & formula injection | `escapeHtml()` on printable schedules, `exportToCsv()` formula prefix escaping, React auto-escaping, zero `dangerouslySetInnerHTML` | Verified clean by scan |
| Hardcoded secrets & token leaks | Startup env validation (`env.config.ts`), redacted JSON request logs (`RequestContextMiddleware`), boolean-only integration health APIs | Verified clean by scan |
| Missing HTTP security headers | Helmet (`HSTS` in prod, `noSniff`, `frameguard: deny`, `strict-origin-when-cross-origin`), `Permissions-Policy`, strict CORS allowlist | Hardened in Phase 9 |

---

## 2. Automated Dependency Audit Findings (`npm audit --omit=dev`)

### Frontend (`d:\work\insurance`)
- **Result:** **`found 0 vulnerabilities`** (verified via `npm.cmd audit --omit=dev`).

### Backend (`d:\work\insurance\backend`)
- **Result:** **15 vulnerabilities (`4 moderate`, `11 high`)** — all transitive dependencies under NestJS v10 / Prisma v6:
  - `deepmerge-ts` (high, via `@prisma/config`), `effect` (high, via `@prisma/config`), `file-type` (moderate, via `@nestjs/common`), `qs` (moderate, via Express)
  - `body-parser`, `multer`, `js-yaml`, `lodash`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/swagger` — **breaking upgrade required** (NestJS v12) before production launch. Track as **HIGH** remediation ticket for pre-production hardening.
- **Note (verified 2026-12-29):** Running `npm audit fix` without `--force` is **unsafe** on this lockfile because it downgrades `@nestjs/common` to `<10.4.16` (introducing `GHSA-cj7v-w2c7-cp7c`) and downgrades `prisma` CLI to `6.12.0` while `@prisma/client` remains `6.19.3`. Reverted immediately; remediate via a planned NestJS + Prisma major upgrade instead.

---

## 3. Static Code & `localStorage` Security Scan Results

- **`dangerouslySetInnerHTML` / `innerHTML` / `eval()` / `new Function`:** **0 matches**
- **Hardcoded secrets (`sk_live_`, `AIza`, `BEGIN RSA PRIVATE KEY`):** **0 matches**
- **`document.write`:** 1 match in `src/lib/store.ts` (`openPrintableDocument`), safeguarded with `escapeHtml()` across callers.
- **`localStorage` audit:** **Zero auth tokens, OTPs, passwords, or card numbers** stored. Used only for local UI draft persistence (`quickcover_app_state_v2`, `quickcover_p3_quote_draft_v1`, `quickcover_p3_proposals_v1`, `quickcover_agent_leads_v2`, `quickcover_employee_notes_v1`).

---

## 4. India Insurance Compliance Evidence Register

| Requirement | Regulatory Reference | Technical Status | Open Gap / Owner Action |
| --- | --- | --- | --- |
| Operating model & intermediary registration | IRDAI Act / Regulations | Disclosed as demonstration platform; zero invented registration numbers | Legal counsel to verify & supply licensed entity details |
| Product wordings & honest pricing | IRDAI Product / Advertising norms | All estimates labelled "Indicative Estimate"; zero fabricated insurer quotes | Attach insurer-approved CIS/wordings & live APIs |
| Claim settlement transparency | IRDAI Protection of Policyholders' Interests | Strict lifecycle states; never guarantees approval | Connect authorized insurer claim status feeds |
| Personal data protection & consent | DPDP Act, 2023 | `ConsentRecord` table, privacy rights endpoints (`data-export`, `account-closure`), masked phone views | Counsel to approve retention periods, DPO contact & privacy notice |
| GST & invoicing | Applicable GST Act & notifications | Per-product configurable tax rate (`pricing.util.ts`) in integer paise | CA / tax counsel to confirm exact product-specific rates before launch |
| Payment security | RBI / Razorpay requirements | Backend HMAC verification, no card/CVV storage, webhook deduplication | Supply production Razorpay keys & run webhook replay tests |

---

## 5. Performance & Accessibility Summary

- **Frontend Code Splitting (`vite build` in `8.63s`):**
  - `HomePage`: `32.45 kB` (`10.07 kB` gzip)
  - `EmployeePortalApp`: `9.17 kB` (`3.20 kB` gzip)
  - `AgentPortalApp`: `10.20 kB` (`3.56 kB` gzip)
  - `CustomerPortalApp`: `24.16 kB` (`6.32 kB` gzip)
  - `AdminControlCenter`: `29.19 kB` (`8.52 kB` gzip)
  - `WorkflowPages`: `23.60 kB` (`6.70 kB` gzip)
  - Three.js (`vendor-three` `941.47 kB`) lazy-loaded asynchronously — never blocks initial hero paint; CSS shield fallback on WebGL failure, mobile, and `prefers-reduced-motion`.
- **Accessibility (WCAG 2.2 AA target):** Skip link, visible focus rings, keyboard-accessible mega menu (`Escape` closes, arrow nav), mobile drawer (`role="dialog"`), RTL Urdu layout support, `a11y-large-text` & `a11y-high-contrast` toggles, `prefers-reduced-motion` verified in Playwright E2E with zero console errors.

---

## 6. Backup, Disaster Recovery & Release Gates

- **Proposed Targets (to be ratified by leadership):** Define formal **RPO** (e.g., ≤ 15 min with PITR) and **RTO** (e.g., ≤ 2 hours) once managed PostgreSQL is provisioned.
- **Health Probes:** `GET /api/v1/health` (liveness) and `GET /api/v1/health/ready` (DB `SELECT 1` + safe boolean integration flags).
- **Release Gate Decision:** **NO-GO for real-money production** until the following external dependencies and reviews are closed:
  1. Provision PostgreSQL 16 + run `prisma migrate deploy` + verify automated backup restore.
  2. Upgrade NestJS backend dependencies to remediate the 11 high transitive advisories (`body-parser`, `multer`, `lodash`, `js-yaml`).
  3. Supply live credentials & pass sandbox E2E tests for Razorpay, MSG91/Twilio, Resend, private S3 (+ malware scan), and IRDAI-authorized insurer APIs.
  4. Enable MFA for privileged admin accounts and obtain written legal/compliance/tax sign-off.

---

## 7. Verified Test Evidence (Executed 2026-12-28)

- **Frontend Vitest (`npm.cmd test`):** `6 passed (6)`, **`75 passed (75)`**
- **Backend Jest (`pricing-and-states.spec.ts` + `integrations.spec.ts`):** `2 passed, 2 total`, **`10 passed, 10 total`**
- **Playwright E2E (`npm.cmd run test:e2e`):** **`8 passed`** across all Phases 1–6 public, workflow, customer, admin, employee, and agent routes with **`errors: []`**
- **Frontend Production Build (`npm.cmd run build`):** exited `0` (`8.63s`)
- **Backend Production Build (`npm.cmd --prefix backend run build`):** exited `0` (0 TS errors)
- **Prisma Client:** `v6.19.3` generated (55 models)
