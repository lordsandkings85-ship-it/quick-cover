import { ReviewItem, REVIEWS } from '../data/insuranceData';
import { escapeHtml } from './security';

export interface PolicyRecord {
  id: string;
  product: string;
  category: 'Motor' | 'Health' | 'Travel' | 'Home' | 'Commercial' | 'Life';
  insuredObject: string;
  nominee: string;
  validFrom: string;
  validTill: string;
  sumInsured: string;
  basePremium: number;
  gstAmount: number;
  totalPremium: number;
  billingCycle: 'yr' | 'mo' | 'trip';
  status: 'Active' | 'Expiring Soon';
  autoPay: boolean;
  ncbPct?: number;
  addons?: string[];
  holderMobile: string;
}

export interface ClaimItem {
  id: string;
  policyId: string;
  policyType: string;
  incidentDate: string;
  description: string;
  status: 'Registered' | 'Inspection In Progress' | 'Approved' | 'Settled';
  stage: 1 | 2 | 3 | 4;
  createdAt: string;
  updatedAt: string;
  photoNames: string[];
  notes: string[];
}

export interface TicketItem {
  id: string;
  subject: string;
  policyId: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  messages: string[];
}

export interface UserProfile {
  phone: string;
  name: string;
  email: string;
  city: string;
  ckycId?: string;
}

export interface AppState {
  user: UserProfile | null;
  policies: PolicyRecord[];
  claims: ClaimItem[];
  tickets: TicketItem[];
  reviews: ReviewItem[];
}

const STORAGE_KEY = 'quickcover_app_state_v2';

function todayStr() {
  return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function addYearsStr(years: number) {
  const d = new Date();
  d.setFullYear(d.getFullYear() + years);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const INITIAL_STATE: AppState = {
  user: null,
  policies: [
    {
      id: 'QC-MOT-884120',
      product: 'Comprehensive Car + Zero Dep',
      category: 'Motor',
      insuredObject: 'KA-04-DK-8337',
      nominee: 'Priya Sharma (Spouse)',
      validFrom: '18 Mar 2026',
      validTill: '18 Mar 2027',
      sumInsured: '₹11.4 Lakh IDV',
      basePremium: 8339,
      gstAmount: 1501,
      totalPremium: 9840,
      billingCycle: 'yr',
      status: 'Active',
      autoPay: true,
      ncbPct: 50,
      addons: ['Zero Depreciation', '24×7 Roadside Assistance'],
      holderMobile: '9876543210',
    },
    {
      id: 'QC-HLT-552904',
      product: 'Health Infinity Wallet',
      category: 'Health',
      insuredObject: 'Self, Spouse (2 Members)',
      nominee: 'Aarav Sharma (Spouse)',
      validFrom: '29 Jan 2026',
      validTill: '29 Jan 2027',
      sumInsured: '₹15 Lakh + Unlimited Restore',
      basePremium: 1280,
      gstAmount: 0,
      totalPremium: 1280,
      billingCycle: 'mo',
      status: 'Expiring Soon',
      autoPay: true,
      addons: ['No Room Rent Cap'],
      holderMobile: '9876543210',
    },
  ],
  claims: [
    {
      id: 'CLM-2026-4821',
      policyId: 'QC-MOT-884120',
      policyType: 'Comprehensive Car + Zero Dep',
      incidentDate: '12 Dec 2026',
      description: 'Minor front bumper scratch while parking; cashless workshop repair requested.',
      status: 'Approved',
      stage: 3,
      createdAt: '12 Dec 2026',
      updatedAt: 'Today, 11:40 AM',
      photoNames: ['bumper-front.jpg', 'plate-closeup.jpg'],
      notes: ['Claim registered online.', 'Self-inspection photos verified.', 'Cashless approval issued to workshop.'],
    },
  ],
  tickets: [
    {
      id: 'TKT-2026-8841',
      subject: 'Update Nominee Address',
      policyId: 'QC-HLT-552904',
      status: 'Resolved',
      createdAt: '18 Dec 2026',
      updatedAt: '20 Dec 2026',
      messages: ['Address change request submitted.', 'Endorsement generated and attached to policy copy.'],
    },
  ],
  reviews: REVIEWS,
};

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      user: parsed.user ?? null,
      policies: Array.isArray(parsed.policies) && parsed.policies.length > 0 ? parsed.policies : INITIAL_STATE.policies,
      claims: Array.isArray(parsed.claims) ? parsed.claims : INITIAL_STATE.claims,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : INITIAL_STATE.tickets,
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : INITIAL_STATE.reviews,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createPolicyId(category: PolicyRecord['category']): string {
  const prefix = category.slice(0, 3).toUpperCase();
  const suffix = Math.floor(100000 + Math.random() * 899999);
  return `QC-${prefix}-${suffix}`;
}

export function createClaimId(): string {
  const yr = new Date().getFullYear();
  return `CLM-${yr}-${Math.floor(1000 + Math.random() * 8999)}`;
}

export function createTicketId(): string {
  const yr = new Date().getFullYear();
  return `TKT-${yr}-${Math.floor(1000 + Math.random() * 8999)}`;
}

export function getDateHelpers() {
  return { todayStr, addYearsStr };
}

export function openPrintableDocument(title: string, htmlBody: string) {
  const safeTitle = escapeHtml(title);
  const win = window.open('', '_blank', 'width=820,height=920');
  if (!win) {
    window.print();
    return;
  }
  win.document.write(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeTitle}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 36px; line-height: 1.5; }
  .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #ffbb00; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 800; }
  .badge { background: #fff9e6; border: 1px solid #ffbb00; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th, td { border: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; font-size: 13px; }
  th { background: #f8fafc; font-weight: 700; }
  .total { font-size: 16px; font-weight: 800; background: #fff9e6; }
  .foot { margin-top: 32px; font-size: 11px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  @media print { button { display: none; } }
</style>
</head>
<body>
  <div class="head">
    <div class="brand">QuickCover Insurance</div>
    <span class="badge">${safeTitle}</span>
  </div>
  ${htmlBody}
  <div class="foot">
    Generated locally on ${escapeHtml(new Date().toLocaleString('en-IN'))}. To save as PDF, choose "Save as PDF" in the print dialog.
  </div>
  <p><button onclick="window.print()" style="margin-top:16px;padding:10px 18px;background:#0f172a;color:#ffbb00;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Print / Save as PDF</button></p>
</body>
</html>`);
  win.document.close();
}
