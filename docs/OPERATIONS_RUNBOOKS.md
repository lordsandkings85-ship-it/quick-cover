# QuickCover Insurance — Operational Runbooks & User Manuals

> Companion to [PHASE_11_HANDOVER.md](file:///d:/work/insurance/docs/PHASE_11_HANDOVER.md). Use these runbooks once production provider credentials and compliance sign-offs are in place.

---

## 1. Quick-Reference Operational Runbooks (14)

| # | Runbook | Trigger | Primary Action & Escalation |
| --- | --- | --- | --- |
| 01 | **Customer Onboarding** | New visitor signup / OTP request | Verify phone via MSG91/Twilio OTP (TTL 5m, max 5 attempts). On failure, confirm SMS provider health via `GET /api/v1/admin/integrations`. |
| 02 | **Quote Assistance** | Quote fails or shows `NO_QUOTES_AVAILABLE` | Check insurer adapter status (`GET /api/v1/health/ready`). Never manually fabricate a premium; label estimates indicative only. |
| 03 | **Proposal Support** | Proposal stuck in `ADDITIONAL_INFORMATION_REQUIRED` | Review missing KYC/vehicle/medical fields via Employee Portal (`#/employee`). Request upload via private signed document flow only. |
| 04 | **Policy Document Support** | Customer cannot download policy PDF | Confirm policy status is `ISSUED`/`ACTIVE` with insurer confirmation reference. Verify S3 storage connectivity; issue fresh short-lived signed URL. |
| 05 | **Claims Escalation** | Claim delayed past SLA or disputed | Escalate to `CLAIMS_MANAGER`. Record insurer decision source and timestamps in `ClaimStatusHistory`. Never promise approval or invent settlement amounts. |
| 06 | **Payment Reconciliation** | Payment captured at Razorpay but `CREATED` locally | Replay/check `WebhookEvent` deduplication table and Razorpay dashboard order ID. Confirm raw-body HMAC signature verification logs. |
| 07 | **Refund Handling** | Cancellation / overpayment refund requested | Requires `FINANCE_MANAGER` role (`payments:refund`). Only refund `CAPTURED` payments inside a DB transaction; record gateway refund ID. |
| 08 | **Renewal Assistance** | Expiring policy within 30/15/7/1 days | Verify customer notification consent before sending reminders. Obtain explicit customer confirmation and insurer renewal confirmation before updating expiry. |
| 09 | **Customer Complaints** | Ticket marked `ESCALATED` or grievance filed | Track via `#/grievance` workflow and `SupportTicket` queue; log response time, root cause, and resolution notes before closing. |
| 10 | **Security Incident Response** | Repeated lockouts, suspected token leak, unauthorized 401/403 spike | Revoke affected `AuthSession` rows immediately, rotate `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` in secrets manager, preserve `AuditLog` entries, notify Security Owner. |
| 11 | **Insurer Integration Outage** | Insurer API timeouts / 5xx errors | Mark adapter degraded/unavailable in integration registry. Display honest downtime message on `#/quote/results`; disable issuance until insurer confirms recovery. |
| 12 | **Data Breach Response** | Confirmed unauthorized PII/document exposure | Isolate affected credentials/bucket, preserve immutable logs, notify Compliance Officer/DPO and Legal Reviewer within regulatory timelines under DPDP Act 2023. |
| 13 | **Production Deployment** | New release rollout | Confirm `NODE_ENV=production`, strong random secrets (`env.config.ts`), `prisma migrate deploy`, run `npm run build` (root & `backend/`), check `/api/v1/health/ready`, monitor JSON access logs. |
| 14 | **Database Recovery** | Corruption / outage / accidental mutation | Restore PostgreSQL from automated PITR/snapshot to isolated staging instance first, verify row counts & financial totals, then cut over connection string and verify `/api/v1/health/ready`. |

---

## 2. Role Manuals & Access Summary

### Administrator Manual (`#/admin`)
- Separate internal portal (not linked from customer navbar/mobile drawer).
- Sign in with provisioned corporate email/phone + password (`SEED_ADMIN_*`).
- Sessions are held **in memory only**; click **Sign Out** to revoke the backend session row.
- Modules: Dashboard (live DB metrics when connected), RBAC Matrix, Policies, Claims, Support Tickets, Integrations (secret-free boolean health), Audit Logs (append-only), Platform Settings.

### Employee Manual (`#/employee`)
- Separate internal workspace (`SEED_EMPLOYEE_*` or assigned staff account).
- Use **My Tasks** to create/update assigned tasks persisted in PostgreSQL (`GET/POST/PATCH /api/v1/employee/tasks`).
- **Rule:** Employees may verify documents and coordinate queues, but must **not** independently approve insurer underwriting decisions or final claim settlements without delegated authority and insurer confirmation.

### Agent / POSP Manual (`#/agent`)
- Manage leads, customer attribution, indicative quotes, and commission statements.
- Regulated product sales require verified agent credentials (`VERIFIED` status). Never bypass duplicate lead checks or claim unconfirmed commissions.

### Customer Support Manual
- Use central support tickets (`OPEN` → `ASSIGNED` → `IN_PROGRESS` → `WAITING_FOR_CUSTOMER` → `ESCALATED` → `RESOLVED` → `CLOSED`).
- Mask phone numbers (`+91 ••••••1234`) in shared views; never request OTPs, passwords, or full card/CVV details from customers.

---

## 3. Environment & Startup Troubleshooting

- **Backend fails with `EADDRINUSE: :::4000`:** Stop stale Node processes (`Get-Process node` / `Stop-Process -Id <PID>`) or set `$env:PORT=4001`.
- **Prisma `EPERM` on `query_engine-windows.dll.node`:** Stop any running `nest start --watch` / `node dist/src/main` process before running `npx prisma generate`.
- **Windows PowerShell blocks `npm`:** Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` inside PowerShell (not `cmd.exe`), or use `npm.cmd`.
- **Seeding local database:** Run `npm.cmd --prefix backend run prisma:seed` after setting `SEED_ADMIN_*` / `SEED_EMPLOYEE_*` in `backend/.env` (`seed.ts` auto-loads `backend/.env` and refuses to run when `NODE_ENV=production`).
