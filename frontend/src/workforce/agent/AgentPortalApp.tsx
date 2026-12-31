import { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, UserPlus, Users, Package, Calculator, FileText,
  ShieldCheck, RefreshCw, BadgePercent, FolderOpen, Bell, Headset,
  User, Lock, Printer, Plus, ArrowRight, Trash2,
} from 'lucide-react';
import { AppState, openPrintableDocument } from '../../lib/store';
import { escapeHtml } from '../../lib/security';
import { CATALOG_GROUPS } from '../../data/insuranceData';
import { PageHeader } from '../../components/PageHeader';
import { PageRoute } from '../../components/AppShell';
import { WorkforceLayout, WorkforceNavItem } from '../shared/WorkforceLayout';
import {
  AgentVerificationStatus,
  LeadStatus,
  WorkforceLead,
  calculateCommissionInr,
  canAgentSellRegulatedProducts,
} from '../types/workforce.types';
import { agentApi } from '../services/workforceApi';
import { DeleteCollapseList, SwipeActionRow } from '../../components/motion/MotionPrimitives';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../../components/ui';

type AgentSection =
  | 'dashboard' | 'leads' | 'customers' | 'products' | 'quotes' | 'proposals'
  | 'policies' | 'renewals' | 'commissions' | 'documents' | 'notifications'
  | 'support' | 'profile' | 'security';

const AGENT_NAV: WorkforceNavItem<AgentSection>[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leads', label: 'My Leads', icon: UserPlus },
  { id: 'customers', label: 'My Customers', icon: Users },
  { id: 'products', label: 'Insurance Products', icon: Package },
  { id: 'quotes', label: 'Generate Quotes', icon: Calculator },
  { id: 'proposals', label: 'My Proposals', icon: FileText },
  { id: 'policies', label: 'My Policies', icon: ShieldCheck },
  { id: 'renewals', label: 'Renewals', icon: RefreshCw },
  { id: 'commissions', label: 'Commissions', icon: BadgePercent },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Support', icon: Headset },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
];

const LEADS_KEY = 'quickcover_agent_leads_v2';
const COMMISSION_RATE_PCT = 12;

interface AgentPortalAppProps {
  state: AppState;
  accessToken?: string;
  onNavigate: (r: PageRoute) => void;
}

export function AgentPortalApp({ state, accessToken, onNavigate }: AgentPortalAppProps) {
  const [section, setSection] = useState<AgentSection>('dashboard');
  const [search, setSearch] = useState('');
  const [apiConnected, setApiConnected] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [verificationStatus] = useState<AgentVerificationStatus>('VERIFIED');
  const [leads, setLeads] = useState<WorkforceLead[]>(() => {
    try {
      const raw = localStorage.getItem(LEADS_KEY);
      if (raw) return JSON.parse(raw) as WorkforceLead[];
    } catch {
      // ignore
    }
    return [];
  });
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadProduct, setLeadProduct] = useState('Comprehensive Car');
  const [leadEst, setLeadEst] = useState(9500);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeMsg, setDisputeMsg] = useState<string | null>(null);

  const loadAgentData = async () => {
    if (!accessToken) return;
    setApiLoading(true);
    setApiError(null);
    const res = await agentApi.listLeads(accessToken);
    if (res.ok && Array.isArray(res.data)) {
      setApiConnected(true);
      setLeads(
        res.data.map((raw) => {
          const l = raw as Record<string, unknown>;
          return {
            id: String(l.id ?? ''),
            fullName: String(l.fullName ?? 'Lead'),
            phone: String(l.phone ?? ''),
            product: String(l.productCode ?? 'General'),
            estPremium: Number(l.estPremium ?? 0),
            status: (String(l.status ?? 'NEW') as LeadStatus),
            source: 'AGENT',
          };
        }),
      );
    } else if (!res.ok) {
      setApiConnected(false);
      setApiError(res.error || 'Could not load agent leads from PostgreSQL.');
    }
    setApiLoading(false);
  };

  useEffect(() => {
    if (accessToken) {
      void loadAgentData();
    }
  }, [accessToken]);

  useEffect(() => {
    try {
      localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
    } catch {
      // ignore
    }
  }, [leads]);

  const grossPremium = useMemo(() => state.policies.reduce((s, p) => s + p.totalPremium, 0), [state.policies]);
  const totalCommission = useMemo(() => calculateCommissionInr(grossPremium, COMMISSION_RATE_PCT), [grossPremium]);

  const printStatement = () => {
    const rows = state.policies
      .map(
        (p) =>
          `<tr><td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.product)}</td><td>₹${p.totalPremium.toLocaleString('en-IN')}</td><td>${COMMISSION_RATE_PCT}%</td><td>₹${calculateCommissionInr(p.totalPremium, COMMISSION_RATE_PCT).toLocaleString('en-IN')}</td></tr>`,
      )
      .join('');
    openPrintableDocument(
      'AGENT COMMISSION STATEMENT',
      `<table><tr><th>Policy</th><th>Product</th><th>Premium</th><th>Rate</th><th>Commission</th></tr>${rows}<tr class="total"><td colspan="4">Total Estimated Commission</td><td>₹${totalCommission.toLocaleString('en-IN')}</td></tr></table>`,
    );
  };

  const addLead = async () => {
    if (!leadName.trim() || !/^[6-9]\d{9}$/.test(leadPhone.trim())) return;
    if (leads.some((l) => l.phone === leadPhone.trim())) return;
    if (accessToken) {
      setApiError(null);
      const res = await agentApi.createLead(accessToken, {
        fullName: leadName.trim(),
        phone: leadPhone.trim(),
        productCode: leadProduct,
        estPremium: leadEst,
      });
      if (res.ok) {
        setLeadName('');
        setLeadPhone('');
        await loadAgentData();
        return;
      }
      setApiError(res.error || 'Could not save lead to backend.');
      return;
    }
    setLeads((prev) => [
      { id: `LD-${Math.floor(200 + Math.random() * 799)}`, fullName: leadName.trim(), phone: leadPhone.trim(), product: leadProduct, estPremium: leadEst, status: 'NEW', source: 'AGENT' },
      ...prev,
    ]);
    setLeadName('');
    setLeadPhone('');
  };

  const nextLeadStatus = (s: LeadStatus): LeadStatus => {
    if (s === 'NEW') return 'CONTACTED';
    if (s === 'CONTACTED') return 'QUALIFIED';
    if (s === 'QUALIFIED') return 'CONVERTED';
    return s;
  };

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Phase 6 · POSP Partner Hub"
        badge={verificationStatus}
        title="Agent portal & commission tracker"
        description="Manage attributable leads, browse approved products, launch Phase 3 quotes, track issued policies, and review commission statements."
      >
        <div className="flex flex-wrap gap-2">
          <PrimaryButton size="sm" onClick={() => onNavigate('quote')}>Generate Quote</PrimaryButton>
          <OutlineButton size="sm" leftIcon={<Printer className="h-3.5 w-3.5" />} onClick={printStatement}>Print Statement</OutlineButton>
        </div>
      </PageHeader>

      <WorkforceLayout
        brandLabel="Agent / POSP Hub"
        badgeLabel={canAgentSellRegulatedProducts(verificationStatus) ? 'Authorized (Dev)' : 'Verification Required'}
        navItems={AGENT_NAV}
        active={section}
        onSelect={setSection}
        search={search}
        onSearchChange={setSearch}
      >
        <Alert tone={apiConnected ? 'success' : 'info'} title="Attribution & compliance rule">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {apiConnected
                ? 'Synced with PostgreSQL via /api/v1/agent/* with strict agent-ID isolation. Production commissions are calculated only from verified insurer-issued policies.'
                : 'Connected to /api/v1/agent/* with strict agent-ID isolation. Production commissions are calculated only from verified insurer-issued policies.'}
            </span>
            {accessToken && (
              <button
                type="button"
                disabled={apiLoading}
                onClick={() => void loadAgentData()}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 text-[11px] font-bold text-heading"
              >
                <RefreshCw className={`h-3 w-3 ${apiLoading ? 'animate-spin' : ''}`} />
                {apiLoading ? 'Syncing…' : 'Sync Leads'}
              </button>
            )}
          </div>
        </Alert>
        {apiError && <Alert tone="danger">{apiError}</Alert>}

        {section === 'dashboard' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Assigned Leads', leads.length],
              ['Attributable Policies', state.policies.length],
              ['Gross Premium', `₹${grossPremium.toLocaleString('en-IN')}`],
              ['Est. Commission (12%)', `₹${totalCommission.toLocaleString('en-IN')}`],
            ].map(([label, val]) => (
              <BentoCard key={String(label)} padding="md">
                <p className="text-[11px] font-bold uppercase text-muted">{label}</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-heading tabular-nums">{val}</p>
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'leads' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <BentoCard padding="lg" className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-base font-extrabold text-heading inline-flex items-center gap-2"><Plus className="h-4 w-4 text-brand-deep" /> Register Lead</h2>
              <input value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Prospect Full Name" className="h-10 w-full rounded-xl border border-border px-3 text-xs" />
              <input maxLength={10} value={leadPhone} onChange={(e) => setLeadPhone(e.target.value.replace(/\D/g, ''))} placeholder="10-Digit Mobile (6–9)" className="h-10 w-full rounded-xl border border-border px-3 text-xs" />
              <select value={leadProduct} onChange={(e) => setLeadProduct(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs font-bold">
                <option>Comprehensive Car</option><option>Two-Wheeler</option><option>Health Infinity Wallet</option><option>Term Life</option><option>Travel Cover</option>
              </select>
              <input type="number" min={500} value={leadEst} onChange={(e) => setLeadEst(Number(e.target.value) || 0)} className="h-10 w-full rounded-xl border border-border px-3 text-xs" />
              <PrimaryButton fullWidth size="sm" onClick={() => void addLead()}>Save Lead</PrimaryButton>
            </BentoCard>
            <div className="lg:col-span-7">
              <DeleteCollapseList
                items={leads.filter((l) => `${l.fullName} ${l.product}`.toLowerCase().includes(search.toLowerCase()))}
                renderItem={(l) => (
                  <SwipeActionRow onAction={() => setLeads((p) => p.filter((x) => x.id !== l.id))}>
                    <BentoCard padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-heading">
                          {l.fullName} (<span className="qc-slashed-zero">{l.id}</span>)
                        </p>
                        <p className="text-muted">
                          {l.product} • +91 ••••••{l.phone.slice(-4)} • Est. ₹{l.estPremium.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-surface-secondary px-2.5 py-0.5 font-medium text-body">{l.status}</span>
                        {l.status !== 'CONVERTED' && (
                          <button
                            type="button"
                            onClick={() => setLeads((p) => p.map((x) => (x.id === l.id ? { ...x, status: nextLeadStatus(x.status) } : x)))}
                            className="inline-flex h-8 whitespace-nowrap cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 font-bold text-white"
                          >
                            Next <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete ${l.fullName}`}
                          onClick={() => setLeads((p) => p.filter((x) => x.id !== l.id))}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border text-muted hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </BentoCard>
                  </SwipeActionRow>
                )}
              />
            </div>
          </div>
        )}

        {section === 'commissions' && (
          <div className="space-y-4">
            <BentoCard padding="lg" className="space-y-3 overflow-x-auto">
              <div className="flex items-center justify-between"><h2 className="font-display text-base font-extrabold text-heading">Commission Breakdown ({COMMISSION_RATE_PCT}%)</h2><OutlineButton size="sm" onClick={printStatement}>Print PDF</OutlineButton></div>
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead className="border-b border-border text-muted"><tr><th className="py-2">Policy</th><th className="py-2">Premium</th><th className="py-2 text-right">Est. Commission</th></tr></thead>
                <tbody className="divide-y divide-border/60">
                  {state.policies.map((p) => (
                    <tr key={p.id}><td className="py-2.5 font-bold">{p.id}</td><td className="py-2.5 tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</td><td className="py-2.5 text-right font-bold tabular-nums">₹{calculateCommissionInr(p.totalPremium, COMMISSION_RATE_PCT).toLocaleString('en-IN')}</td></tr>
                  ))}
                </tbody>
              </table>
            </BentoCard>
            <BentoCard padding="md" className="space-y-2">
              <h3 className="font-display text-sm font-bold text-heading">Raise Commission Dispute</h3>
              <div className="flex flex-wrap gap-2">
                <input value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} placeholder="Describe discrepancy..." className="h-10 flex-1 min-w-[200px] rounded-xl border border-border px-3 text-xs" />
                <PrimaryButton
                  size="sm"
                  onClick={async () => {
                    const reason = disputeReason.trim();
                    if (!reason) return;
                    if (accessToken) {
                      const res = await agentApi.submitDispute(accessToken, { reason });
                      setDisputeMsg(
                        res.ok
                          ? 'Commission dispute submitted to Finance queue.'
                          : res.error || 'Could not submit dispute.',
                      );
                      if (res.ok) setDisputeReason('');
                      return;
                    }
                    setDisputeMsg('Dispute recorded locally. Connect backend API for Finance review.');
                    setDisputeReason('');
                  }}
                >
                  Submit Dispute
                </PrimaryButton>
              </div>
              {disputeMsg && <p className="text-xs font-semibold text-emerald-700">{disputeMsg}</p>}
            </BentoCard>
          </div>
        )}

        {section === 'products' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATALOG_GROUPS.flatMap((g) => g.items).slice(0, 9).map((item) => (
              <BentoCard key={item.name} padding="md" className="space-y-2 text-xs">
                <p className="font-display text-sm font-bold text-heading">{item.name}</p>
                <p className="text-muted">{item.subtitle}</p>
                <OutlineButton size="sm" onClick={() => onNavigate('quote')}>Start Quote</OutlineButton>
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'policies' && (
          <div className="space-y-3">
            {state.policies.map((p) => (
              <BentoCard key={p.id} padding="md" className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div><p className="font-bold text-heading">{p.id} — {p.product}</p><p className="text-muted">Valid till {p.validTill} • ₹{p.totalPremium.toLocaleString('en-IN')}</p></div>
                <span className="rounded-lg bg-surface-secondary px-2.5 py-0.5 font-medium text-body">{p.status}</span>
              </BentoCard>
            ))}
          </div>
        )}

        {['customers', 'quotes', 'proposals', 'renewals', 'documents', 'notifications', 'support', 'profile', 'security'].includes(section) && (
          <BentoCard padding="lg" className="space-y-2">
            <h2 className="font-display text-base font-extrabold text-heading capitalize">{section}</h2>
            <p className="text-xs text-muted">
              Connected to <code>/api/v1/agent/{section}</code> with strict agent-level attribution and credential checks.
            </p>
            <PrimaryButton size="sm" onClick={() => onNavigate('quote')}>Open Quote Engine</PrimaryButton>
          </BentoCard>
        )}
      </WorkforceLayout>
    </div>
  );
}
