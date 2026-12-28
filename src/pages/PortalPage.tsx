import { useState } from 'react';
import {
  Printer,
  RefreshCw,
  FileCheck2,
  LogOut,
  Ticket,
  Sparkles,
  UserCog,
  Check,
  Ban,
  CreditCard,
  FolderOpen,
  Bell,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import {
  PolicyRecord,
  ClaimItem,
  TicketItem,
  UserProfile,
  openPrintableDocument,
} from '../lib/store';
import { escapeHtml } from '../lib/security';
import { PageHeader } from '../components/PageHeader';
import { PageRoute } from '../components/AppShell';

type PortalTab = 'dashboard' | 'policies' | 'claims' | 'payments' | 'documents' | 'support' | 'notifications';

interface PortalPageProps {
  user: UserProfile;
  policies: PolicyRecord[];
  claims: ClaimItem[];
  tickets: TicketItem[];
  onUpdateUser: (u: UserProfile) => void;
  onRenewPolicy: (id: string) => void;
  onToggleMandate: (id: string) => void;
  onUpdateNominee: (id: string, nominee: string) => void;
  onSignOut: () => void;
  onNavigate: (r: PageRoute) => void;
}

const PORTAL_TABS: { id: PortalTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'policies', label: 'Policies', icon: ShieldCheck },
  { id: 'claims', label: 'Claims', icon: FileCheck2 },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
  { id: 'support', label: 'Support', icon: Ticket },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export function PortalPage({
  user,
  policies,
  claims,
  tickets,
  onUpdateUser,
  onRenewPolicy,
  onToggleMandate,
  onUpdateNominee,
  onSignOut,
  onNavigate,
}: PortalPageProps) {
  const [tab, setTab] = useState<PortalTab>('dashboard');
  const [notice, setNotice] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  const [draftEmail, setDraftEmail] = useState(user.email);
  const [draftCity, setDraftCity] = useState(user.city);
  const [draftCkyc, setDraftCkyc] = useState(user.ckycId ?? '');
  const [editingNominee, setEditingNominee] = useState<string | null>(null);
  const [nomineeVal, setNomineeVal] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handlePrint = (p: PolicyRecord) => {
    openPrintableDocument(
      'POLICY SCHEDULE',
      `<table>
        <tr><th>Policy Number</th><td><strong>${escapeHtml(p.id)}</strong></td></tr>
        <tr><th>Policyholder</th><td>${escapeHtml(user.name)} (+91 ${escapeHtml(user.phone)})</td></tr>
        <tr><th>Product</th><td>${escapeHtml(p.product)}</td></tr>
        <tr><th>Insured Object</th><td>${escapeHtml(p.insuredObject)}</td></tr>
        <tr><th>Nominee</th><td>${escapeHtml(p.nominee)}</td></tr>
        <tr><th>Sum Insured / IDV</th><td>${escapeHtml(p.sumInsured)}</td></tr>
        <tr><th>Valid Period</th><td>${escapeHtml(p.validFrom)} — ${escapeHtml(p.validTill)}</td></tr>
        <tr><th>Auto-Pay Mandate</th><td>${p.autoPay ? 'Active' : 'Disabled'}</td></tr>
        <tr><th>Base Premium</th><td>₹${p.basePremium.toLocaleString('en-IN')}</td></tr>
        <tr><th>GST</th><td>₹${p.gstAmount.toLocaleString('en-IN')}</td></tr>
        <tr class="total"><th>Total Premium</th><td>₹${p.totalPremium.toLocaleString('en-IN')} / ${escapeHtml(p.billingCycle)}</td></tr>
      </table>`,
    );
  };

  const expiringCount = policies.filter((p) => p.status === 'Expiring Soon').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;

  const notifications = [
    ...policies
      .filter((p) => p.status === 'Expiring Soon')
      .map((p) => ({ title: `Renewal due: ${p.product}`, detail: `Policy ${p.id} expires on ${p.validTill}.`, tone: 'amber' as const })),
    ...claims.slice(0, 3).map((c) => ({ title: `Claim ${c.id}: ${c.status}`, detail: c.updatedAt, tone: 'slate' as const })),
    ...tickets.slice(0, 2).map((t) => ({ title: `Ticket ${t.id}: ${t.status}`, detail: t.subject, tone: 'slate' as const })),
  ];

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Policyholder Account"
        badge={`+91 ${user.phone}`}
        title={`Welcome, ${user.name}`}
        description="Manage your policies, renewals, claims, receipts, documents, support tickets, and notifications."
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEditingProfile((v) => !v)}
            className="h-11 px-4 rounded-full border border-slate-300 bg-white hover:border-[#ffbb00] text-sm font-bold text-slate-900 inline-flex items-center gap-2 cursor-pointer"
          >
            <UserCog className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="h-11 px-5 rounded-full border border-slate-300 bg-white hover:border-rose-400 text-sm font-bold text-slate-900 inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {notice && (
          <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-900">
            {notice}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2">
          {PORTAL_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`h-10 px-4 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active ? 'bg-slate-900 text-[#ffbb00] border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-[#ffbb00]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {editingProfile && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateUser({ ...user, name: draftName.trim() || user.name, email: draftEmail.trim(), city: draftCity.trim(), ckycId: draftCkyc.trim() });
              setEditingProfile(false);
              flash('Profile updated & saved.');
            }}
            className="bento-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
          >
            <label className="text-xs font-bold text-slate-700">Full Name<input value={draftName} onChange={(e) => setDraftName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium mt-1" /></label>
            <label className="text-xs font-bold text-slate-700">Email<input type="email" value={draftEmail} onChange={(e) => setDraftEmail(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium mt-1" /></label>
            <label className="text-xs font-bold text-slate-700">City<input value={draftCity} onChange={(e) => setDraftCity(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium mt-1" /></label>
            <label className="text-xs font-bold text-slate-700">14-Digit CKYC ID<input maxLength={14} value={draftCkyc} onChange={(e) => setDraftCkyc(e.target.value.replace(/\D/g, ''))} placeholder="Optional" className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold mt-1" /></label>
            <button type="submit" className="h-11 px-6 rounded-xl bg-[#ffbb00] text-slate-900 font-bold text-sm cursor-pointer">Save Profile</button>
          </form>
        )}

        {(tab === 'dashboard' || tab === 'policies') && (
          <>
            {tab === 'dashboard' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bento-card p-5"><p className="text-xs font-bold text-slate-500 uppercase">Active Policies</p><p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">{policies.length}</p></div>
                <div className="bento-card p-5"><p className="text-xs font-bold text-slate-500 uppercase">Expiring Soon</p><p className="font-display text-3xl font-extrabold text-[#9a6700] mt-1 tabular-nums">{expiringCount}</p></div>
                <div className="bento-card p-5"><p className="text-xs font-bold text-slate-500 uppercase">Total Claims</p><p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">{claims.length}</p></div>
                <div className="bento-card p-5"><p className="text-xs font-bold text-slate-500 uppercase">Open Tickets</p><p className="font-display text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">{openTickets}</p></div>
              </div>
            )}

            <section className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">My Policies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {policies.map((pol) => (
                  <div key={pol.id} className="bento-card p-6 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">{pol.category}</span>
                          <h3 className="font-display font-bold text-lg text-slate-900 mt-2">{pol.product}</h3>
                          <p className="text-xs text-slate-500 font-medium">{pol.id} • {pol.insuredObject}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${pol.status === 'Active' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                          {pol.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><p className="text-slate-500">Cover</p><p className="font-bold text-slate-900 mt-0.5">{pol.sumInsured}</p></div>
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><p className="text-slate-500">Premium</p><p className="font-bold text-slate-900 mt-0.5 tabular-nums">₹{pol.totalPremium.toLocaleString('en-IN')}/{pol.billingCycle}</p></div>
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><p className="text-slate-500">Valid Till</p><p className="font-bold text-slate-900 mt-0.5">{pol.validTill}</p></div>
                      </div>

                      <div className="text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
                        {editingNominee === pol.id ? (
                          <form onSubmit={(e) => { e.preventDefault(); onUpdateNominee(pol.id, nomineeVal.trim() || pol.nominee); setEditingNominee(null); flash(`Nominee updated for ${pol.id}.`); }} className="flex w-full gap-2">
                            <input value={nomineeVal} onChange={(e) => setNomineeVal(e.target.value)} className="flex-1 h-8 px-2 rounded-lg border border-slate-300 bg-white text-xs" placeholder="Nominee name & relation" />
                            <button type="submit" className="h-8 px-3 rounded-lg bg-slate-900 text-[#ffbb00] text-xs font-bold cursor-pointer"><Check className="w-3.5 h-3.5" /></button>
                          </form>
                        ) : (
                          <>
                            <span><strong>Nominee:</strong> {pol.nominee}</span>
                            <button type="button" onClick={() => { setEditingNominee(pol.id); setNomineeVal(pol.nominee); }} className="text-[#9a6700] font-bold hover:underline cursor-pointer">Edit</button>
                          </>
                        )}
                      </div>

                      {pol.ncbPct !== undefined && (
                        <div className="rounded-xl bg-[#fff9e6] border border-[#ffbb00]/60 px-3 py-2 text-xs font-semibold text-slate-900 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#9a6700] shrink-0" />
                          <span>Current NCB: {pol.ncbPct}% • Auto-Pay: {pol.autoPay ? 'ON' : 'OFF'}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button type="button" onClick={() => handlePrint(pol)} className="h-10 px-4 rounded-xl bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <Printer className="w-3.5 h-3.5" /><span>Print / PDF</span>
                      </button>
                      <button type="button" onClick={() => { onRenewPolicy(pol.id); flash(`Renewed ${pol.id} for +1 year.`); }} className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:border-[#ffbb00] text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                        <RefreshCw className="w-3.5 h-3.5" /><span>Renew +1 Yr</span>
                      </button>
                      <button type="button" onClick={() => { onToggleMandate(pol.id); flash(`Updated Auto-Pay mandate for ${pol.id}.`); }} className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:border-rose-400 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                        <Ban className="w-3.5 h-3.5" /><span>{pol.autoPay ? 'Cancel Mandate' : 'Enable Auto-Pay'}</span>
                      </button>
                      <button type="button" onClick={() => onNavigate('claims')} className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:border-[#ffbb00] text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                        <FileCheck2 className="w-3.5 h-3.5" /><span>Claim</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'claims' && (
          <section className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold text-slate-900">Claims Timeline ({claims.length})</h2>
              <button type="button" onClick={() => onNavigate('claims')} className="text-xs font-bold text-[#9a6700] hover:underline cursor-pointer">
                File New Claim →
              </button>
            </div>
            <div className="space-y-3">
              {claims.map((c) => (
                <div key={c.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-sm text-slate-900">{c.id} • {c.policyType}</p>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#fff9e6] border border-[#ffbb00]">{c.status}</span>
                  </div>
                  <p className="text-xs text-slate-600">{c.description}</p>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-[#ffbb00]" style={{ width: `${(c.stage / 4) * 100}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-400">Policy: {c.policyId} • Updated {c.updatedAt}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'payments' && (
          <section className="bento-card p-6 space-y-4 overflow-x-auto">
            <h2 className="font-display text-xl font-extrabold text-slate-900">Payment History &amp; Receipts</h2>
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr><th className="px-4 py-3 font-bold">Policy</th><th className="px-4 py-3 font-bold">Base</th><th className="px-4 py-3 font-bold">GST</th><th className="px-4 py-3 font-bold text-right">Total</th><th className="px-4 py-3 font-bold text-right">Receipt</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {policies.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-bold">{p.id}</td>
                    <td className="px-4 py-3 tabular-nums">₹{p.basePremium.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 tabular-nums">₹{p.gstAmount.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => handlePrint(p)} className="text-[#9a6700] font-bold hover:underline cursor-pointer">Print PDF</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'documents' && (
          <section className="bento-card p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900">Digital Document Vault</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {policies.map((p) => (
                <div key={p.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{p.id} Schedule</p>
                    <p className="text-xs text-slate-500">{p.product}</p>
                  </div>
                  <button type="button" onClick={() => handlePrint(p)} className="h-9 px-3 rounded-lg bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                    <Printer className="w-3.5 h-3.5" /> PDF
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {(tab === 'dashboard' || tab === 'support') && (
          <section className="bento-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold text-slate-900 inline-flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#9a6700]" />
                Service Tickets ({tickets.length})
              </h2>
              <button type="button" onClick={() => onNavigate('claims')} className="text-xs font-bold text-[#9a6700] hover:underline cursor-pointer">
                Open Service Desk →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-slate-900">{t.id} • {t.subject}</p>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">{t.status}</span>
                  </div>
                  <p className="text-xs text-slate-600">{t.messages[t.messages.length - 1]}</p>
                  <p className="text-[11px] text-slate-400">Policy: {t.policyId} • Updated {t.updatedAt}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'notifications' && (
          <section className="bento-card p-6 space-y-3">
            <h2 className="font-display text-xl font-extrabold text-slate-900">Notifications</h2>
            {notifications.map((n, idx) => (
              <div key={`${n.title}-${idx}`} className={`rounded-2xl border p-4 text-xs ${n.tone === 'amber' ? 'bg-[#fff9e6] border-[#ffbb00]' : 'bg-slate-50 border-slate-200'}`}>
                <p className="font-bold text-slate-900">{n.title}</p>
                <p className="text-slate-600 mt-0.5">{n.detail}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
