import { useState, useMemo, useEffect } from 'react';
import {
  Printer,
  RefreshCw,
  FileCheck2,
  Plus,
  CheckCheck,
  ShieldAlert,
  Download,
  Laptop,
  Trash2,
  ArrowRight,
  Ban,
} from 'lucide-react';
import {
  PolicyRecord,
  ClaimItem,
  TicketItem,
  UserProfile,
  createClaimId,
  createTicketId,
  openPrintableDocument,
} from '../../lib/store';
import { escapeHtml } from '../../lib/security';
import { CustomerLayout } from '../layout/CustomerLayout';
import { customerApi } from '../services/customerApi';
import {
  ClaimStatusBadge,
  CustomerEmptyState,
  DashboardMetricCard,
} from '../components/CustomerWidgets';
import { CustomerSection } from '../types';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../../components/ui';

interface CustomerPortalAppProps {
  initialSection?: CustomerSection;
  accessToken?: string;
  user: UserProfile;
  policies: PolicyRecord[];
  claims: ClaimItem[];
  tickets: TicketItem[];
  onUpdateUser: (u: UserProfile) => void;
  onRenewPolicy: (id: string) => void;
  onToggleMandate: (id: string) => void;
  onUpdateNominee: (id: string, nominee: string) => void;
  onAddClaim: (c: ClaimItem) => void;
  onAddTicket: (t: TicketItem) => void;
  onSignOut: () => void;
  onNavigateHash: (hash: string) => void;
}

export function CustomerPortalApp({
  initialSection = 'dashboard',
  accessToken,
  user,
  policies,
  claims,
  tickets,
  onUpdateUser,
  onRenewPolicy,
  onToggleMandate,
  onUpdateNominee,
  onAddClaim,
  onAddTicket,
  onSignOut,
  onNavigateHash,
}: CustomerPortalAppProps) {
  const [section, setSection] = useState<CustomerSection>(initialSection);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [notice, setNotice] = useState<string | null>(null);
  const [readAll, setReadAll] = useState(false);

  // Profile form state
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [city, setCity] = useState(user.city);
  const [ckyc, setCkyc] = useState(user.ckycId ?? '');

  // Register claim state
  const [claimPolicyId, setClaimPolicyId] = useState(policies[0]?.id ?? '');
  const [claimDate, setClaimDate] = useState(new Date().toISOString().slice(0, 10));
  const [claimDesc, setClaimDesc] = useState('');

  // Support ticket state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');

  // Local security sessions preview (replaced by GET /api/v1/customer/security/sessions when backend runs)
  const [sessions, setSessions] = useState([
    { id: 'current-browser', device: 'Current Browser Session', location: 'Local Workspace', lastActive: 'Active now' },
  ]);
  const [apiSynced, setApiSynced] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    void (async () => {
      const [dash, sess] = await Promise.all([
        customerApi.getDashboard(accessToken),
        customerApi.listSessions(accessToken),
      ]);
      if (dash.ok) setApiSynced(true);
      if (sess.ok && Array.isArray(sess.data) && sess.data.length > 0) {
        setSessions(
          sess.data.map((s) => ({
            id: s.id,
            device: s.userAgent || 'Authenticated Device',
            location: s.ipAddress || 'Verified IP',
            lastActive: s.createdAt,
          })),
        );
      }
    })();
  }, [accessToken]);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const notifications = useMemo(
    () => [
      ...policies
        .filter((p) => p.status === 'Expiring Soon')
        .map((p) => ({ id: `ren-${p.id}`, title: `Renewal reminder: ${p.product}`, detail: `${p.id} expires ${p.validTill}.` })),
      ...claims.slice(0, 3).map((c) => ({ id: `clm-${c.id}`, title: `Claim ${c.id}: ${c.status}`, detail: c.updatedAt })),
      ...tickets.slice(0, 2).map((t) => ({ id: `tkt-${t.id}`, title: `Support ticket ${t.id}: ${t.status}`, detail: t.subject })),
    ],
    [policies, claims, tickets],
  );

  const unreadCount = readAll ? 0 : notifications.length;

  const filteredPolicies = policies.filter(
    (p) =>
      (catFilter === 'ALL' || p.category.toUpperCase() === catFilter) &&
      `${p.id} ${p.product} ${p.insuredObject}`.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredClaims = claims.filter((c) =>
    `${c.id} ${c.policyId} ${c.description} ${c.status}`.toLowerCase().includes(search.toLowerCase()),
  );

  const printSchedule = (p: PolicyRecord) => {
    openPrintableDocument(
      'POLICY SCHEDULE',
      `<table>
        <tr><th>Policy ID</th><td>${escapeHtml(p.id)}</td></tr>
        <tr><th>Policyholder</th><td>${escapeHtml(user.name)} (+91 ${escapeHtml(user.phone)})</td></tr>
        <tr><th>Product</th><td>${escapeHtml(p.product)}</td></tr>
        <tr><th>Insured</th><td>${escapeHtml(p.insuredObject)}</td></tr>
        <tr><th>Nominee</th><td>${escapeHtml(p.nominee)}</td></tr>
        <tr><th>Sum Insured</th><td>${escapeHtml(p.sumInsured)}</td></tr>
        <tr><th>Validity</th><td>${escapeHtml(p.validFrom)} — ${escapeHtml(p.validTill)}</td></tr>
        <tr class="total"><th>Total Premium</th><td>₹${p.totalPremium.toLocaleString('en-IN')} / ${escapeHtml(p.billingCycle)}</td></tr>
      </table>`,
    );
  };

  return (
    <CustomerLayout
      active={section}
      onSelect={(s) => {
        setSection(s);
        onNavigateHash(`#/customer/${s}`);
      }}
      userName={user.name}
      userPhone={user.phone}
      unreadCount={unreadCount}
      search={search}
      onSearchChange={setSearch}
      onSignOut={onSignOut}
    >
      <div className="space-y-6">
        <Alert tone={apiSynced ? 'success' : 'info'} title="Backend connection status">
          {apiSynced
            ? 'Authenticated with /api/v1/customer/* via Bearer JWT with strict customer-ID isolation.'
            : 'Portal API endpoints are wired under /api/v1/customer/* with strict JWT & customer-ID isolation. When PostgreSQL is offline locally, this workspace displays your active browser session state.'}
        </Alert>

        {notice && <Alert tone="success">{notice}</Alert>}

        {section === 'dashboard' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <DashboardMetricCard label="Active Policies" value={policies.length} hint="Current account records" />
              <DashboardMetricCard label="Pending Claims" value={claims.filter((c) => c.stage < 3).length} hint="Awaiting review/approval" accent="amber" />
              <DashboardMetricCard label="Upcoming Renewals" value={policies.filter((p) => p.status === 'Expiring Soon').length} hint="Approaching expiry" />
              <DashboardMetricCard label="Open Support" value={tickets.filter((t) => t.status !== 'Resolved').length} hint="Tracked tickets" accent="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <BentoCard padding="lg" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-heading">Recent Policies</h2>
                  <button type="button" onClick={() => setSection('policies')} className="text-xs font-bold text-brand-deep hover:underline cursor-pointer">
                    View All →
                  </button>
                </div>
                {policies.slice(0, 3).map((p) => (
                  <div key={p.id} className="rounded-2xl border border-border bg-background p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-heading">{p.product}</p>
                      <p className="text-muted">{p.id} • Valid till {p.validTill}</p>
                    </div>
                    <OutlineButton size="sm" onClick={() => printSchedule(p)}>PDF</OutlineButton>
                  </div>
                ))}
              </BentoCard>

              <BentoCard padding="lg" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-heading">Quick Actions</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <PrimaryButton onClick={() => onNavigateHash('#/quote')} rightIcon={<ArrowRight className="w-4 h-4" />}>Buy Insurance</PrimaryButton>
                  <OutlineButton onClick={() => setSection('claims')} leftIcon={<FileCheck2 className="w-4 h-4" />}>Register Claim</OutlineButton>
                  <OutlineButton onClick={() => setSection('renewals')} leftIcon={<RefreshCw className="w-4 h-4" />}>Renew Policy</OutlineButton>
                  <OutlineButton onClick={() => setSection('support')} leftIcon={<Plus className="w-4 h-4" />}>Contact Support</OutlineButton>
                </div>
              </BentoCard>
            </div>
          </>
        )}

        {section === 'policies' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['ALL', 'MOTOR', 'HEALTH', 'TRAVEL', 'HOME', 'LIFE', 'COMMERCIAL'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`h-9 rounded-full border px-3.5 text-xs font-bold cursor-pointer ${catFilter === cat ? 'border-navy bg-navy text-primary' : 'border-border bg-surface text-body'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {filteredPolicies.length === 0 ? (
              <CustomerEmptyState title="No matching policies" description="Try clearing the category or search filter." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredPolicies.map((p) => (
                  <BentoCard key={p.id} padding="lg" className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-lg bg-surface-secondary text-body">{p.category}</span>
                        <h3 className="mt-2 font-display text-lg font-extrabold text-heading">{p.product}</h3>
                        <p className="text-xs text-muted">{p.id} • {p.insuredObject}</p>
                      </div>
                      <ClaimStatusBadge status={p.status} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-xl bg-background p-2.5 border border-border"><p className="text-muted">Cover</p><p className="font-bold text-heading">{p.sumInsured}</p></div>
                      <div className="rounded-xl bg-background p-2.5 border border-border"><p className="text-muted">Premium</p><p className="font-bold text-heading tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</p></div>
                      <div className="rounded-xl bg-background p-2.5 border border-border"><p className="text-muted">Expiry</p><p className="font-bold text-heading">{p.validTill}</p></div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <PrimaryButton size="sm" onClick={() => printSchedule(p)} leftIcon={<Printer className="w-3.5 h-3.5" />}>Schedule PDF</PrimaryButton>
                      <OutlineButton size="sm" onClick={() => { onRenewPolicy(p.id); flash(`Renewal recorded locally for ${p.id}.`); }}>Renew +1 Yr</OutlineButton>
                      <OutlineButton size="sm" onClick={() => { onToggleMandate(p.id); flash(`Auto-pay updated for ${p.id}.`); }} leftIcon={<Ban className="w-3.5 h-3.5" />}>
                        {p.autoPay ? 'Pause Auto-Pay' : 'Enable Auto-Pay'}
                      </OutlineButton>
                      <OutlineButton size="sm" onClick={() => onUpdateNominee(p.id, user.name)}>Sync Nominee</OutlineButton>
                    </div>
                  </BentoCard>
                ))}
              </div>
            )}
          </div>
        )}

        {section === 'claims' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <BentoCard padding="lg" className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-heading">Register a Claim</h2>
              <label className="block text-xs font-bold text-heading">
                Select Policy
                <select value={claimPolicyId} onChange={(e) => setClaimPolicyId(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-normal">
                  {policies.map((p) => <option key={p.id} value={p.id}>{p.id} — {p.product}</option>)}
                </select>
              </label>
              <label className="block text-xs font-bold text-heading">
                Incident Date
                <input type="date" value={claimDate} onChange={(e) => setClaimDate(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border px-3 text-sm font-normal" />
              </label>
              <label className="block text-xs font-bold text-heading">
                Description
                <textarea rows={3} value={claimDesc} onChange={(e) => setClaimDesc(e.target.value)} placeholder="Describe what happened..." className="mt-1 w-full rounded-xl border border-border p-3 text-sm font-normal" />
              </label>
              <PrimaryButton
                fullWidth
                onClick={() => {
                  const pol = policies.find((p) => p.id === claimPolicyId) ?? policies[0];
                  if (!pol || claimDesc.trim().length < 10) {
                    flash('Enter at least 10 characters describing the incident.');
                    return;
                  }
                  const c: ClaimItem = {
                    id: createClaimId(),
                    policyId: pol.id,
                    policyType: pol.product,
                    incidentDate: claimDate,
                    description: claimDesc.trim(),
                    status: 'Registered',
                    stage: 1,
                    createdAt: 'Today',
                    updatedAt: 'Just now',
                    photoNames: [],
                    notes: ['Claim registered in local workspace.'],
                  };
                  onAddClaim(c);
                  setClaimDesc('');
                  flash(`Claim ${c.id} registered.`);
                }}
              >
                Submit Claim Request
              </PrimaryButton>
            </BentoCard>

            <div className="lg:col-span-7 space-y-3">
              {filteredClaims.length === 0 ? (
                <CustomerEmptyState title="No claims found" description="Register a claim using the form or clear your search filter." />
              ) : (
                filteredClaims.map((c) => (
                  <BentoCard key={c.id} padding="md" className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-sm font-extrabold text-heading">{c.id} — {c.policyType}</p>
                      <ClaimStatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-body">{c.description}</p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div className="h-full bg-primary" style={{ width: `${(c.stage / 4) * 100}%` }} />
                    </div>
                    <p className="text-[11px] text-muted">Policy: {c.policyId} • Updated {c.updatedAt}</p>
                  </BentoCard>
                ))
              )}
            </div>
          </div>
        )}

        {section === 'renewals' && (
          <div className="space-y-4">
            {policies.map((p) => (
              <BentoCard key={p.id} padding="md" className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-sm font-extrabold text-heading">{p.product} ({p.id})</p>
                  <p className="text-xs text-muted">Valid till {p.validTill} • ₹{p.totalPremium.toLocaleString('en-IN')}/{p.billingCycle}</p>
                </div>
                <PrimaryButton size="sm" onClick={() => { onRenewPolicy(p.id); flash(`Renewal recorded locally for ${p.id}.`); }}>
                  Confirm Renewal
                </PrimaryButton>
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'payments' && (
          <BentoCard padding="md" className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-border text-muted">
                <tr><th className="py-3 pr-4">Policy</th><th className="py-3 px-4">Base</th><th className="py-3 px-4">GST</th><th className="py-3 px-4 text-right">Total</th><th className="py-3 pl-4 text-right">Receipt</th></tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {policies.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-bold text-heading">{p.id}</td>
                    <td className="py-3 px-4 tabular-nums">₹{p.basePremium.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 tabular-nums">₹{p.gstAmount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</td>
                    <td className="py-3 pl-4 text-right">
                      <button type="button" onClick={() => printSchedule(p)} className="font-bold text-brand-deep hover:underline cursor-pointer">
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BentoCard>
        )}

        {section === 'documents' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {policies.map((p) => (
              <BentoCard key={p.id} padding="md" className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-sm font-bold text-heading">{p.id} Policy Schedule</p>
                  <p className="text-xs text-muted">{p.product}</p>
                </div>
                <OutlineButton size="sm" onClick={() => printSchedule(p)} leftIcon={<Download className="w-3.5 h-3.5" />}>
                  PDF
                </OutlineButton>
              </BentoCard>
            ))}
          </div>
        )}

        {section === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <BentoCard padding="lg" className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-heading">Create Support Ticket</h2>
              <input value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Subject" className="h-11 w-full rounded-xl border border-border px-3 text-sm" />
              <textarea rows={3} value={ticketMsg} onChange={(e) => setTicketMsg(e.target.value)} placeholder="Describe how we can help..." className="w-full rounded-xl border border-border p-3 text-sm" />
              <PrimaryButton
                fullWidth
                onClick={() => {
                  if (ticketSubject.trim().length < 4) {
                    flash('Enter a concise ticket subject.');
                    return;
                  }
                  const t: TicketItem = {
                    id: createTicketId(),
                    subject: ticketSubject.trim(),
                    policyId: policies[0]?.id ?? 'GENERAL',
                    status: 'Open',
                    createdAt: 'Today',
                    updatedAt: 'Just now',
                    messages: [ticketMsg.trim() || 'Ticket created from customer portal.'],
                  };
                  onAddTicket(t);
                  setTicketSubject('');
                  setTicketMsg('');
                  flash(`Support ticket ${t.id} created.`);
                }}
              >
                Submit Ticket
              </PrimaryButton>
            </BentoCard>
            <div className="lg:col-span-7 space-y-3">
              {tickets.map((t) => (
                <BentoCard key={t.id} padding="md" className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-heading">{t.id} — {t.subject}</p>
                    <ClaimStatusBadge status={t.status} />
                  </div>
                  <p className="text-xs text-body">{t.messages[t.messages.length - 1]}</p>
                </BentoCard>
              ))}
            </div>
          </div>
        )}

        {section === 'notifications' && (
          <BentoCard padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-heading">Notifications ({unreadCount} unread)</h2>
              <OutlineButton size="sm" leftIcon={<CheckCheck className="w-3.5 h-3.5" />} onClick={() => setReadAll(true)}>
                Mark All Read
              </OutlineButton>
            </div>
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div key={n.id} className={`rounded-xl border p-4 text-xs ${readAll ? 'border-border bg-background opacity-75' : 'border-primary/60 bg-primary-soft/60'}`}>
                  <p className="font-bold text-heading">{n.title}</p>
                  <p className="text-muted mt-0.5">{n.detail}</p>
                </div>
              ))}
            </div>
          </BentoCard>
        )}

        {section === 'profile' && (
          <BentoCard padding="lg" className="space-y-4">
            <h2 className="font-display text-lg font-extrabold text-heading">Profile &amp; Preferences</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-xs font-bold text-heading">Full Name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border px-3 text-sm font-normal" /></label>
              <label className="text-xs font-bold text-heading">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border px-3 text-sm font-normal" /></label>
              <label className="text-xs font-bold text-heading">City<input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border px-3 text-sm font-normal" /></label>
              <label className="text-xs font-bold text-heading">14-Digit CKYC ID<input maxLength={14} value={ckyc} onChange={(e) => setCkyc(e.target.value.replace(/\D/g, ''))} className="mt-1 h-11 w-full rounded-xl border border-border px-3 text-sm font-normal" /></label>
            </div>
            <PrimaryButton onClick={() => { onUpdateUser({ ...user, name: name.trim() || user.name, email: email.trim(), city: city.trim(), ckycId: ckyc.trim() }); flash('Profile saved.'); }}>
              Save Profile Changes
            </PrimaryButton>
          </BentoCard>
        )}

        {section === 'security' && (
          <div className="space-y-5">
            <BentoCard padding="lg" className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-heading">Active Sessions</h2>
              {sessions.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background p-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Laptop className="h-4 w-4 text-brand-deep" />
                    <div>
                      <p className="font-bold text-heading">{s.device}</p>
                      <p className="text-muted">{s.location} • {s.lastActive}</p>
                    </div>
                  </div>
                  <OutlineButton size="sm" leftIcon={<Trash2 className="w-3.5 h-3.5" />} onClick={() => { setSessions((prev) => prev.filter((x) => x.id !== s.id)); flash('Session revoked locally.'); }}>
                    Revoke
                  </OutlineButton>
                </div>
              ))}
            </BentoCard>

            <BentoCard padding="lg" className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-heading inline-flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-brand-deep" /> Privacy Rights &amp; Data Requests</h2>
              <div className="flex flex-wrap gap-2">
                <OutlineButton size="sm" onClick={() => flash('Data export request logged (connect backend API to process).')}>Request Data Export</OutlineButton>
                <OutlineButton size="sm" onClick={() => flash('Account closure request requires re-verification on the backend.')}>Request Account Closure</OutlineButton>
              </div>
            </BentoCard>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
