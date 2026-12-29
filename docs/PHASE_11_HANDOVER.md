# QuickCover Insurance — Phase 11 System Integration & Launch Handover Report

> **Date:** 2026-12-29
> **API Spec:** OpenAPI `3.0.0` — **146 paths** registered at `/api/docs`
> **Database:** PostgreSQL (`quickcover_db`) — **1 migration applied**, **55 Prisma models**, **16 roles**, **11 permissions**, **6 products**, **1 sandbox insurer adapter**
> **Release Decision:** **NO GO** for real-money production launch (see Section 6)

---

## 1. System Integration Matrix (5 Platform Experiences)

| Platform Experience | Frontend Route(s) | Auth Boundary | Backend Module(s) | Live API Wiring Status |
| --- | --- | --- | --- | --- |
| **Public Website** | `#/`, `#/insurance*`, `#/claims`, `#/claims/track`, `#/calculators`, `#/resources*`, `#/about`, `#/contact`, `#/faq`, `#/grievance`, `#/privacy`, `#/terms`, `#/utilities` | Unauthenticated, rate-limited public endpoints | `PublicModule`, `ProductsModule`, `QuotesModule` | Wired (`POST /api/v1/support/contact`, `POST /api/v1/claims/track`, `POST /api/v1/quotes`); falls back gracefully when API offline |
| **Customer Portal** | `#/login`, `#/register`, `#/verify-otp`, `#/forgot-password`, `#/portal`, `#/customer/*`, `#/quote*`, `#/proposal/:id`, `#/payment/:proposalId`, `#/policy/:id`, `#/renewals` | Mobile OTP + Bearer JWT (`customerId` ownership) | `AuthModule`, `CustomerPortalModule`, `QuotesModule`, `ProposalsModule`, `PoliciesModule`, `ClaimsModule`, `PaymentsModule`, `RenewalsModule`, `DocumentsModule`, `SupportModule` | Typed REST client (`src/customer/services/customerApi.ts`) wired; live SMS OTP & Razorpay require env keys |
| **Admin Portal (Separate)** | `#/admin` *(hidden from public header/mobile nav; no public chrome)* | Dedicated login screen (`StaffAuthGate`) → `POST /api/v1/auth/login` + server `RolesGuard` (9 admin roles); in-memory JWT only | `AdminModule`, `IntegrationsModule`, `ReportsModule`, `CmsModule`, `SettingsModule`, `CustomersModule`, `EmployeesModule`, `AgentsModule`, `CommissionsModule` | **Wired in Phase 11:** `App.tsx` passes `accessToken` to `AdminControlCenter`, syncing live DB metrics (`GET /admin/dashboard`), boolean integration health (`GET /admin/integrations`), and audit trail (`GET /admin/audit-logs`) |
| **Employee Portal (Separate)** | `#/employee` *(hidden from public header/mobile nav; no public chrome)* | Dedicated login screen (`StaffAuthGate`) → `POST /api/v1/auth/login` + server `RolesGuard` (13 staff roles); in-memory JWT only | `WorkforceModule`, `ClaimsModule`, `SupportModule`, `PoliciesModule`, `RenewalsModule` | **Wired in Phase 11:** `App.tsx` passes `accessToken` to `EmployeePortalApp`, syncing live PostgreSQL tasks (`GET/POST/PATCH /employee/tasks`) |
| **Agent / POSP Portal** | `#/agent` | Bearer JWT + `agentId` isolation (`WorkforceModule`) | `WorkforceModule`, `AgentsModule`, `CommissionsModule` | Typed REST client (`agentApi` in `src/workforce/services/workforceApi.ts`) wired; UI currently uses local browser state until authenticated agent login flow is added |

---

## 2. Backend Module Inventory (`25` Registered Modules in `AppModule`)

All modules are imported and compiled in [main.ts](file:///d:/work/insurance/backend/src/main.ts):

`HealthModule`, `AuthModule`, `CustomersModule`, `EmployeesModule`, `AgentsModule`, `ProductsModule`, `InsurersModule`, `QuotesModule`, `ProposalsModule`, `PoliciesModule`, `RenewalsModule`, `ClaimsModule`, `PaymentsModule`, `DocumentsModule`, `CommissionsModule`, `SupportModule`, `NotificationsModule`, `ReportsModule`, `CmsModule`, `SettingsModule`, `AdminModule`, `IntegrationsModule`, `PublicModule`, `CustomerPortalModule`, `WorkforceModule`.

---

## 3. Live API & PostgreSQL Probe Evidence (Executed 2026-12-29)

Started compiled `dist/src/main.js` on temporary port `4099`, probed endpoints, and shut down cleanly:

| Check | HTTP Status | Observed Response |
| --- | --- | --- |
| `GET /api/v1/health` | **200** | `{"status":"ok","service":"quickcover-api"}` |
| `GET /api/v1/health/ready` | **200** | `{"status":"ready","database":"connected","integrations":{"database":true,"redis":false,"razorpay":false,"razorpayWebhook":false,"resend":false,"smsOtp":false,"objectStorage":false,"insurerApi":false}}` |
| `GET /api/v1/admin/dashboard` (unauth) | **401** | `Missing Bearer access token.` |
| `GET /api/v1/employee/dashboard` (unauth) | **401** | `Missing Bearer access token.` |
| `GET /api/v1/agent/dashboard` (unauth) | **401** | `Missing Bearer access token.` |
| `GET /api/v1/customer/dashboard` (unauth) | **401** | `Missing Bearer access token.` |
| `POST /api/v1/auth/login` (invalid) | **401** | `Invalid credentials.` |
| `GET /api/docs-json` | **200** | OpenAPI `3.0.0`, **`146` paths** |

### Database Integrity Check (`quickcover_db`)
- **Migration status:** `1 migration found in prisma/migrations — Database schema is up to date!`
- **Seeded baseline counts:** `roles: 16`, `permissions: 11`, `products: 6`, `insurers: 1` (sandbox adapter), `users: 0` (no hardcoded passwords).
- **Monetary precision:** Integer-paise calculations in `pricing.util.ts`; Prisma schema uses `Decimal` for monetary columns.
- **State machines:** `assertTransition()` enforces valid transitions across Quote, Proposal, Underwriting, Payment, and Policy lifecycles (tested in `pricing-and-states.spec.ts` and `phase11-rbac.spec.ts`).

---

## 4. 20-Scenario End-to-End Traceability Matrix

| # | Scenario | Automated Evidence | Status |
| --- | --- | --- | --- |
| 01 | Anonymous visitor explores insurance & starts a quote | Playwright `smoke.spec.ts` (mega menu, plate lookup, quote modal) | **PASS** |
| 02 | Customer creates account & verifies contact via OTP | `AuthModule` hashed OTP + rate limits; requires live MSG91/Twilio key | **BLOCKED (SMS key)** |
| 03 | Customer creates & retrieves indicative quote | `QuotesModule` + `pricing-and-states.spec.ts` | **PASS (indicative)** |
| 04 | Customer compares actual insurer offers | `UnconfiguredInsurerAdapter` refuses fabricated quotes | **BLOCKED (Insurer API)** |
| 05 | Customer submits proposal | `ProposalsModule` + UI route `#/proposal/:id` | **PASS (schema/API)** |
| 06 | Authorized employee reviews proposal | Separate `#/employee` login + `RolesGuard` (`phase11-rbac.spec.ts`) | **PASS (RBAC/API)** |
| 07 | Insurer returns underwriting decision | Requires authorized insurer API integration | **BLOCKED (Insurer API)** |
| 08 | Customer completes verified payment | `RazorpayAdapter` HMAC + webhook dedup (`integrations.spec.ts`); no live keys | **BLOCKED (Razorpay keys)** |
| 09 | Insurer confirms policy issuance | Policy state machine blocks issuance without confirmation | **BLOCKED (Insurer API)** |
| 10 | Customer views/downloads issued policy | `CustomerPortalModule` + private S3 signed URL boundary | **BLOCKED (S3 bucket)** |
| 11 | Customer registers claim | `ClaimsModule` + `CustomerPortalModule` | **PASS (API/schema)** |
| 12 | Claims team processes permitted operations | `WorkforceModule` + `RolesGuard` | **PASS (RBAC/API)** |
| 13 | Customer receives actual claim status update | `POST /api/v1/claims/track` + `ClaimsModule` history | **PASS (API) / BLOCKED (SMS/email)** |
| 14 | Renewal workflow identifies expiring policy | `RenewalsModule` + `#/renewals` route | **PASS (API/UI)** |
| 15 | Customer reviews actual renewal offer | Requires authorized insurer API | **BLOCKED (Insurer API)** |
| 16 | Customer authorizes renewal | UI + `RenewalsModule` | **PASS (workflow boundary)** |
| 17 | Insurer confirms renewal | Requires authorized insurer API | **BLOCKED (Insurer API)** |
| 18 | Customer opens support ticket | `POST /api/v1/support/contact` + `SupportModule` | **PASS (API/schema)** |
| 19 | Support team responds & resolves ticket | `AdminControlCenter` / `EmployeePortalApp` + `SupportModule` | **PASS (API/UI)** |
| 20 | Auditor reviews read-only audit records | `phase11-rbac.spec.ts` (`AUDITOR` read-only, denied `settings:write`) + `AdminControlCenter` live `/admin/audit-logs` | **PASS** |

---

## 5. Known Limitations & Unresolved Blockers

1. **External Provider Credentials (all unset in `backend/.env`):** `REDIS_URL`, `RAZORPAY_*`, `RESEND_API_KEY`, `MSG91_*` / `SMS_PROVIDER_API_KEY`, `WHATSAPP_*`, `INSURER_API_*`, `API_SETU_*`, `OBJECT_STORAGE_*` / `S3_*`.
2. **Backend Dependency Advisories:** `15` transitive vulnerabilities (`4 moderate`, `11 high`) under NestJS v10 / Prisma v6. Non-force `npm audit fix` is unsafe (downgrades `@nestjs/common` to `<10.4.16` and `prisma` to `6.12.0`); requires a planned NestJS v10 → v12 major upgrade.
3. **Privileged Accounts & MFA:** `0` staff user accounts are provisioned (`SEED_ADMIN_*` / `SEED_EMPLOYEE_*` unset). TOTP/hardware MFA for `ADMIN`/`SUPER_ADMIN` must be enabled before production.
4. **Separate Agent Auth Gate:** `#/agent` still renders inside the public shell rather than a dedicated `StaffAuthGate`.
5. **Automated Test Coverage:** Full Playwright live-backend authenticated E2E (running against real seeded PostgreSQL accounts + sandbox Razorpay/insurer mocks) is pending provider sandbox setup.
6. **Legal / Compliance / Tax Sign-Off:** No IRDAI registration number, licensed intermediary details, DPO contact, or CA-confirmed GST table have been published yet.

---

## 6. Mandatory Go-Live Approval Register

| Approval Owner | Sign-Off Status | Notes |
| --- | --- | --- |
| Technical Lead | Pending | Requires NestJS v12 upgrade & live backend E2E |
| Security Owner | Pending | Requires MFA, AV upload scan, external pen-test |
| Business Owner | Pending | Requires commercial agreements with insurers |
| Insurance Compliance Officer | Pending | Requires IRDAI authorization & CIS/wordings |
| Qualified Legal Reviewer | Pending | Requires DPDP Act privacy notice & Terms approval |
| Finance / Payment Ops Owner | Pending | Requires live Razorpay sandbox reconciliation |
| Customer Support Owner | Pending | Requires verified support email/phone & SLA staffing |

**Final Launch Decision: `NO GO`** — Platform architecture, RBAC boundaries, database schema, live readiness probes, and separate Admin/Employee portals are implemented and verified locally, but live external integrations, security upgrades, staff account provisioning, and mandatory regulatory/legal approvals remain open.
