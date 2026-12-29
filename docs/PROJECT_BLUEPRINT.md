# QuickCover Insurance — Master Product Blueprint (Traceability Edition)

> **Source Document:** *QuickCover Insurance — Full Project Summary & End-to-End Product Blueprint* (36 pages, dated 28 Dec 2026).
> **Status:** Blueprint specification — **does not** assert active licenses, insurer partnerships, or production integrations. See [PHASE_11_HANDOVER.md](file:///d:/work/insurance/docs/PHASE_11_HANDOVER.md) for current verified implementation status and go-live decision (**NO GO**).

---

## Codebase Traceability Map (Sections 1–22)

| Blueprint Section | Key Content | Implemented In |
| --- | --- | --- |
| **1. Executive Summary & Vision** | Core value prop, trust-before-conversion, truthful status | [AboutPage.tsx](file:///d:/work/insurance/src/pages/AboutPage.tsx), [HomePage.tsx](file:///d:/work/insurance/src/pages/HomePage.tsx) |
| **2. Business Model & Regulatory Boundaries** | 6 operating models, critical distinction, IRDAI / Bima Bharosa / Motor Vehicles Act | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [AboutPage.tsx](file:///d:/work/insurance/src/pages/AboutPage.tsx), [InfoPages.tsx](file:///d:/work/insurance/src/pages/InfoPages.tsx) |
| **3. Insurance Fundamentals & Terminology** | 18 core concepts, indemnity vs fixed-benefit, policy structure | [glossaryContent.ts](file:///d:/work/insurance/src/data/glossaryContent.ts) |
| **4. Insurance Product Catalogue** | Life (8), Health (10), Motor (7 + 9 add-ons incl. Tyre & Personal Belongings), Property/Home (8), Travel (7), Business/Specialist (10) | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [insuranceData.ts](file:///d:/work/insurance/src/data/insuranceData.ts), [productPageExtras.ts](file:///d:/work/insurance/src/data/productPageExtras.ts) |
| **5. Policy Lifecycle & Customer Journey** | 11 lifecycle stages, onboarding, quote vs policy rule | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [state-machines.ts](file:///d:/work/insurance/backend/src/common/state-machines.ts) |
| **6. Quote, Underwriting, Payment & Issuance** | Product input models, 6 underwriting outcomes, 7 payment exception rules | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [payments.module.ts](file:///d:/work/insurance/backend/src/modules/payments/payments.module.ts), [WorkflowPages.tsx](file:///d:/work/insurance/src/pages/WorkflowPages.tsx) |
| **7. Claims Management — End to End** | 12 claim stages, Motor/Health/Life/Travel/Home/Business guides, 8 claim roles, regulatory caution | [claimsContent.ts](file:///d:/work/insurance/src/data/claimsContent.ts), [ClaimsPage.tsx](file:///d:/work/insurance/src/pages/ClaimsPage.tsx), [claims.module.ts](file:///d:/work/insurance/backend/src/modules/claims/claims.module.ts) |
| **8. Policy Servicing, Renewals & Grievances** | Endorsements, renewal flow, 30-day free-look framework note, Bima Bharosa / Ombudsman | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [InfoPages.tsx](file:///d:/work/insurance/src/pages/InfoPages.tsx) |
| **9. Website IA & UX Tokens** | `#FFBB00`, `#0F172A`, `#F8FAFC`, Plus Jakarta Sans, IBM Plex Sans, Bento Grid, WCAG AA, RTL Urdu | [AppShell.tsx](file:///d:/work/insurance/src/components/AppShell.tsx), `src/index.css` |
| **10. Customer Portal** | 10-section self-service portal, 6-digit OTP flow, session revocation | `src/customer/`, `backend/src/modules/customer-portal/` |
| **11. Admin, Employee & Agent Portals** | Isolated `#/admin` & `#/employee` login portals (`StaffAuthGate`), Agent portal `#/agent` | [StaffAuthGate.tsx](file:///d:/work/insurance/src/components/StaffAuthGate.tsx), [AdminControlCenter.tsx](file:///d:/work/insurance/src/admin/AdminControlCenter.tsx), [EmployeePortalApp.tsx](file:///d:/work/insurance/src/workforce/employee/EmployeePortalApp.tsx), `src/workforce/agent/` |
| **12. Departments & Operating Model** | 9 departments, segregation of duties | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [AboutPage.tsx](file:///d:/work/insurance/src/pages/AboutPage.tsx) |
| **13. Functional Requirements** | Auth, product/quote, proposal/policy, claims, notifications, localization | Backend 25 NestJS modules (`backend/src/modules/`) |
| **14. Data Model & Database Design** | PostgreSQL system of record, 55 Prisma models, UUIDs, Decimal money, UTC timestamps | [schema.prisma](file:///d:/work/insurance/backend/prisma/schema.prisma) |
| **15. API & Integration Architecture** | OpenAPI 3.0.0 (`146` paths), provider adapters, bounded retry, idempotency | `backend/src/modules/integrations/`, [main.ts](file:///d:/work/insurance/backend/src/main.ts) |
| **16. Security, Privacy & Compliance** | RBAC, Helmet headers, `scrypt` hashing, HMAC webhooks, no tokens in `localStorage` | [PHASE9_AUDIT_REPORT.md](file:///d:/work/insurance/PHASE9_AUDIT_REPORT.md), [phase11-rbac.spec.ts](file:///d:/work/insurance/backend/test/phase11-rbac.spec.ts) |
| **17. Reports, Analytics & KPIs** | 7 formal KPI definitions, separation of gross premium / collected / commission | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts), [AdminControlCenter.tsx](file:///d:/work/insurance/src/admin/AdminControlCenter.tsx) |
| **18–20. Stack, Testing & Roadmap** | React 19 + Vite 6 + Tailwind v4 + NestJS + Prisma + PostgreSQL; Vitest + Jest + Playwright | [PHASE_11_HANDOVER.md](file:///d:/work/insurance/docs/PHASE_11_HANDOVER.md), [OPERATIONS_RUNBOOKS.md](file:///d:/work/insurance/docs/OPERATIONS_RUNBOOKS.md) |
| **21. Risks, Dependencies & Decisions** | 10 key risk mitigations & 9 pre-launch business decisions | [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts) (`BLUEPRINT_RISKS`) |
| **22. Glossary & Official Resources** | 16 technical/insurance acronyms, IRDAI, Bima Bharosa, India Code, Parivahan | [glossaryContent.ts](file:///d:/work/insurance/src/data/glossaryContent.ts), [blueprintData.ts](file:///d:/work/insurance/src/data/blueprintData.ts) |
