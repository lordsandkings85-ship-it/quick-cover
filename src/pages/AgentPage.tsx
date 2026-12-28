import { useState, useEffect, FormEvent } from 'react';
import { BadgePercent, Printer, Plus, ShieldCheck, ArrowRight, Trash2 } from 'lucide-react';
import { AppState, openPrintableDocument } from '../lib/store';
import { PageHeader } from '../components/PageHeader';
import { PageRoute } from '../components/AppShell';
import { escapeHtml } from '../lib/security';

interface AgentLead {
  id: string;
  customer: string;
  product: string;
  estPremium: number;
  stage: 'New Lead' | 'Quoted' | 'Proposal Submitted';
}

interface AgentPageProps {
  state: AppState;
  onNavigate: (r: PageRoute) => void;
}

const COMMISSION_RATE = 0.12;
const LEADS_KEY = 'quickcover_agent_leads_v1';
const NEXT_STAGE: Record<AgentLead['stage'], AgentLead['stage']> = {
  'New Lead': 'Quoted',
  Quoted: 'Proposal Submitted',
  'Proposal Submitted': 'Proposal Submitted',
};

export function AgentPage({ state, onNavigate }: AgentPageProps) {
  const [leads, setLeads] = useState<AgentLead[]>(() => {
    try {
      const raw = localStorage.getItem(LEADS_KEY);
      if (raw) return JSON.parse(raw) as AgentLead[];
    } catch {
      // ignore
    }
    return [
      { id: 'LD-101', customer: 'Ankit Verma', product: 'Comprehensive Car', estPremium: 11200, stage: 'Quoted' },
      { id: 'LD-102', customer: 'Neha Kulkarni', product: 'Health Infinity Wallet', estPremium: 15400, stage: 'Proposal Submitted' },
    ];
  });
  const [customerName, setCustomerName] = useState('');
  const [productName, setProductName] = useState('Comprehensive Car');
  const [estPremium, setEstPremium] = useState(9500);

  useEffect(() => {
    try {
      localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
    } catch {
      // ignore
    }
  }, [leads]);

  const totalSales = state.policies.reduce((s, p) => s + p.totalPremium, 0);
  const totalCommission = Math.round(totalSales * COMMISSION_RATE);

  const handleAddLead = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    setLeads((prev) => [
      {
        id: `LD-${Math.floor(200 + Math.random() * 799)}`,
        customer: customerName.trim(),
        product: productName,
        estPremium,
        stage: 'New Lead',
      },
      ...prev,
    ]);
    setCustomerName('');
  };

  const printStatement = () => {
    const rows = state.policies
      .map(
        (p) =>
          `<tr><td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.product)}</td><td>₹${p.totalPremium.toLocaleString('en-IN')}</td><td>12%</td><td>₹${Math.round(p.totalPremium * COMMISSION_RATE).toLocaleString('en-IN')}</td></tr>`,
      )
      .join('');
    openPrintableDocument(
      'POSP COMMISSION STATEMENT',
      `<table>
        <tr><th>Policy ID</th><th>Product</th><th>Premium</th><th>Rate</th><th>Commission</th></tr>
        ${rows}
        <tr class="total"><td colspan="4">Total Estimated Commission</td><td>₹${totalCommission.toLocaleString('en-IN')}</td></tr>
      </table>`,
    );
  };

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="POSP Partner Hub"
        badge="12% Standard Rate"
        title="Agent portal & commission tracker"
        description="Manage persistent customer leads, advance pipeline stages, launch quotes, and print commission statements."
      >
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('home')} className="h-10 px-4 rounded-full bg-[#ffbb00] text-slate-900 text-xs font-bold cursor-pointer">
            Generate Quote
          </button>
          <button type="button" onClick={printStatement} className="h-10 px-4 rounded-full bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> Print Statement
          </button>
        </div>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bento-card p-5"><p className="text-xs font-bold uppercase text-slate-500">Tracked Policies</p><p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">{state.policies.length}</p></div>
          <div className="bento-card p-5"><p className="text-xs font-bold uppercase text-slate-500">Gross Premium</p><p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">₹{totalSales.toLocaleString('en-IN')}</p></div>
          <div className="bento-card p-5 bg-[#fff9e6] border-[#ffbb00]/60"><p className="text-xs font-bold uppercase text-slate-700">Est. Commission (12%)</p><p className="font-display text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">₹{totalCommission.toLocaleString('en-IN')}</p></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bento-card p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900 inline-flex items-center gap-2"><Plus className="w-5 h-5 text-[#9a6700]" /> Add Customer Lead</h2>
            <form onSubmit={handleAddLead} className="space-y-3">
              <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm" />
              <select value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold">
                <option>Comprehensive Car</option>
                <option>Two-Wheeler Insurance</option>
                <option>Health Infinity Wallet</option>
                <option>International Travel</option>
                <option>Glow Plus Term Life</option>
              </select>
              <input type="number" min={500} value={estPremium} onChange={(e) => setEstPremium(Number(e.target.value) || 0)} className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-sm font-semibold" />
              <button type="submit" className="w-full h-11 rounded-xl bg-slate-900 text-[#ffbb00] text-sm font-bold cursor-pointer">Save Lead</button>
            </form>
          </div>

          <div className="lg:col-span-7 bento-card p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900 inline-flex items-center gap-2"><BadgePercent className="w-5 h-5 text-[#9a6700]" /> Lead Pipeline ({leads.length})</h2>
            <div className="space-y-3">
              {leads.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No leads yet. Add a lead on the left to start tracking.</p>
              ) : (
                leads.map((l) => (
                  <div key={l.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-sm text-slate-900">{l.customer} • {l.id}</p>
                      <p className="text-xs text-slate-600">{l.product} • Est. ₹{l.estPremium.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-800">{l.stage}</span>
                      {l.stage !== 'Proposal Submitted' && (
                        <button
                          type="button"
                          onClick={() => setLeads((prev) => prev.map((x) => (x.id === l.id ? { ...x, stage: NEXT_STAGE[x.stage] } : x)))}
                          title="Advance lead stage"
                          className="h-8 px-2.5 rounded-lg bg-[#ffbb00] text-slate-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          Next <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove lead ${l.customer}`}
                        onClick={() => setLeads((prev) => prev.filter((x) => x.id !== l.id))}
                        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Admin verification status and commission payouts synchronize with PostgreSQL when the backend API is running.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
