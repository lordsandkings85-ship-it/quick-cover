import { useState, useMemo } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  UserCheck,
  Package,
  Building2,
  Calculator,
  ShieldCheck,
  RefreshCw,
  FileWarning,
  CreditCard,
  RotateCcw,
  BadgePercent,
  Ticket,
  BarChart3,
  FileText,
  Bell,
  History,
  Settings,
  Download,
  Search,
  CheckCircle2,
  XCircle,
  Send,
} from 'lucide-react';
import { AppState, ClaimItem, PolicyRecord, TicketItem } from '../lib/store';
import { CATALOG_GROUPS } from '../data/insuranceData';
import { exportToCsv } from '../lib/security';
import { PageHeader } from '../components/PageHeader';
import { DataTable } from '../components/DataTable';
import { AdminCharts } from '../components/AdminCharts';

const ADMIN_MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'employees', label: 'Employees', icon: Briefcase },
  { id: 'agents', label: 'Agents (POSP)', icon: UserCheck },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'insurers', label: 'Providers', icon: Building2 },
  { id: 'quotes', label: 'Quotations', icon: Calculator },
  { id: 'policies', label: 'Policies', icon: ShieldCheck },
  { id: 'renewals', label: 'Renewals', icon: RefreshCw },
  { id: 'claims', label: 'Claims', icon: FileWarning },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'refunds', label: 'Refunds', icon: RotateCcw },
  { id: 'commissions', label: 'Commissions', icon: BadgePercent },
  { id: 'tickets', label: 'Support Tickets', icon: Ticket },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'cms', label: 'CMS', icon: FileText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'audit', label: 'Audit Logs', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type AdminModuleId = (typeof ADMIN_MODULES)[number]['id'];

interface AdminPageProps {
  state: AppState;
  onAdvanceClaim: (id: string) => void;
  onRenewPolicy: (id: string) => void;
  onResolveTicket?: (id: string) => void;
}

const INSURER_ADAPTERS = [
  { code: 'SANDBOX_MOTOR', name: 'QuickCover Sandbox Motor', category: 'Motor', mode: 'Estimate Only', status: 'Active (Dev)' },
  { code: 'HEALTH_ADAPTER', name: 'Authorized Health Insurer API', category: 'Health', mode: 'Requires API Key', status: 'Awaiting Credentials' },
  { code: 'LIFE_ADAPTER', name: 'Authorized Life Insurer API', category: 'Life', mode: 'Requires API Key', status: 'Awaiting Credentials' },
  { code: 'TRAVEL_ADAPTER', name: 'Authorized Travel Insurer API', category: 'Travel', mode: 'Requires API Key', status: 'Awaiting Credentials' },
  { code: 'RAZORPAY_PG', name: 'Razorpay Payment Gateway', category: 'Payments', mode: 'HMAC + Webhook', status: 'Awaiting Credentials' },
];

const INITIAL_EMPLOYEES = [
  { code: 'EMP-101', name: 'Riya Nair', department: 'Claims', role: 'Claims Manager', status: 'Active' },
  { code: 'EMP-102', name: 'Arjun Menon', department: 'Underwriting', role: 'Underwriter', status: 'Active' },
  { code: 'EMP-103', name: 'Sneha Joshi', department: 'Support', role: 'Customer Support', status: 'Active' },
  { code: 'EMP-104', name: 'Vikram Rao', department: 'Finance', role: 'Finance Executive', status: 'Active' },
];

export function AdminPage({ state, onAdvanceClaim, onRenewPolicy, onResolveTicket }: AdminPageProps) {
  const [moduleId, setModuleId] = useState<AdminModuleId>('dashboard');
  const [search, setSearch] = useState('');
  const [verifiedAgents, setVerifiedAgents] = useState<Record<string, 'VERIFIED' | 'REJECTED'>>({
    'AGT-1001': 'VERIFIED',
  });
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('Sales Executive');
  const [announcement, setAnnouncement] = useState('Indicative estimates only — configure authorized insurer API keys for live quotes.');
  const [notifText, setNotifText] = useState('');
  const [notificationsLog, setNotificationsLog] = useState<{ ts: string; channel: string; message: string }[]>([
    { ts: new Date().toLocaleString('en-IN'), channel: 'In-App', message: 'Renewal reminder queued for policies expiring within 30 days.' },
  ]);
  const [quoteExpiryHours, setQuoteExpiryHours] = useState(48);
  const [commissionPct, setCommissionPct] = useState(12);
  const [auditEntries, setAuditEntries] = useState<{ ts: string; action: string; entity: string; actor: string }[]>([
    { ts: new Date().toLocaleString('en-IN'), action: 'ADMIN_CONSOLE_OPENED', entity: 'system', actor: 'local-session' },
  ]);

  const recordAudit = (action: string, entity: string) => {
    setAuditEntries((prev) => [{ ts: new Date().toLocaleString('en-IN'), action, entity, actor: 'admin' }, ...prev]);
  };

  const metrics = useMemo(() => {
    const activePolicies = state.policies.filter((p) => p.status === 'Active').length;
    const expiringPolicies = state.policies.filter((p) => p.status === 'Expiring Soon').length;
    const pendingClaims = state.claims.filter((c) => c.stage < 3).length;
    const approvedClaims = state.claims.filter((c) => c.status === 'Approved' || c.status === 'Settled').length;
    const premiumTotal = state.policies.reduce((s, p) => s + p.totalPremium, 0);
    return {
      totalCustomers: Math.max(1, new Set(state.policies.map((p) => p.holderMobile)).size),
      totalPolicies: state.policies.length,
      activePolicies,
      expiringPolicies,
      totalClaims: state.claims.length,
      pendingClaims,
      approvedClaims,
      premiumTotal,
      ticketsOpen: state.tickets.filter((t) => t.status !== 'Resolved').length,
    };
  }, [state]);

  const customerRows = useMemo(() => {
    const map = new Map<string, { mobile: string; name: string; policies: number; premium: number; claims: number }>();
    for (const p of state.policies) {
      const existing = map.get(p.holderMobile) ?? {
        mobile: p.holderMobile,
        name: state.user?.phone === p.holderMobile ? state.user.name : 'Policyholder',
        policies: 0,
        premium: 0,
        claims: 0,
      };
      existing.policies += 1;
      existing.premium += p.totalPremium;
      map.set(p.holderMobile, existing);
    }
    for (const c of state.claims) {
      const pol = state.policies.find((p) => p.id === c.policyId);
      if (pol) {
        const entry = map.get(pol.holderMobile);
        if (entry) entry.claims += 1;
      }
    }
    return Array.from(map.values()).filter((r) =>
      `${r.name} ${r.mobile}`.toLowerCase().includes(search.toLowerCase()),
    );
  }, [state, search]);

  const allCatalogRows = useMemo(
    () =>
      CATALOG_GROUPS.flatMap((g) =>
        g.items.map((item) => ({
          group: g.title,
          name: item.name,
          subtitle: item.subtitle ?? 'Standard policy coverage',
          category: item.tab.toUpperCase(),
        })),
      ).filter((r) => `${r.group} ${r.name} ${r.subtitle}`.toLowerCase().includes(search.toLowerCase())),
    [search],
  );

  const exportPoliciesCsv = () => {
    exportToCsv(
      'quickcover-policies.csv',
      ['Policy ID', 'Product', 'Category', 'Insured', 'Valid Till', 'Premium', 'GST', 'Status', 'AutoPay'],
      state.policies.map((p) => [p.id, p.product, p.category, p.insuredObject, p.validTill, p.totalPremium, p.gstAmount, p.status, p.autoPay]),
    );
    recordAudit('EXPORT_POLICIES_CSV', 'policies');
  };

  const exportClaimsCsv = () => {
    exportToCsv(
      'quickcover-claims.csv',
      ['Claim ID', 'Policy ID', 'Product', 'Incident Date', 'Status', 'Updated'],
      state.claims.map((c) => [c.id, c.policyId, c.policyType, c.incidentDate, c.status, c.updatedAt]),
    );
    recordAudit('EXPORT_CLAIMS_CSV', 'claims');
  };

  const exportCommissionsCsv = () => {
    exportToCsv(
      'quickcover-commissions.csv',
      ['Policy ID', 'Product', 'Premium', 'Rate %', 'Commission INR'],
      state.policies.map((p) => [p.id, p.product, p.totalPremium, commissionPct, Math.round((p.totalPremium * commissionPct) / 100)]),
    );
    recordAudit('EXPORT_COMMISSIONS_CSV', 'commissions');
  };

  const filteredPolicies = state.policies.filter((p) =>
    `${p.id} ${p.product} ${p.insuredObject} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredClaims = state.claims.filter((c: ClaimItem) =>
    `${c.id} ${c.policyId} ${c.policyType} ${c.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredTickets = state.tickets.filter((t: TicketItem) =>
    `${t.id} ${t.subject} ${t.policyId} ${t.status}`.toLowerCase().includes(search.toLowerCase()),
  );

  const policyColumns = useMemo<ColumnDef<PolicyRecord, unknown>[]>(
    () => [
      { accessorKey: 'id', header: 'Policy ID', cell: (i) => <span className="font-bold text-slate-900">{String(i.getValue())}</span> },
      { accessorKey: 'product', header: 'Product' },
      { accessorKey: 'insuredObject', header: 'Insured' },
      { accessorKey: 'validTill', header: 'Valid Till' },
      {
        accessorKey: 'totalPremium',
        header: 'Total',
        cell: (i) => <span className="font-bold tabular-nums">₹{Number(i.getValue()).toLocaleString('en-IN')}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (i) => <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold">{String(i.getValue())}</span>,
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => {
              onRenewPolicy(row.original.id);
              recordAudit('POLICY_RENEWED', row.original.id);
            }}
            className="h-8 px-3 rounded-lg bg-slate-900 text-[#ffbb00] font-bold cursor-pointer"
          >
            Renew +1 Yr
          </button>
        ),
      },
    ],
    [onRenewPolicy],
  );

  const claimColumns = useMemo<ColumnDef<ClaimItem, unknown>[]>(
    () => [
      { accessorKey: 'id', header: 'Claim ID', cell: (i) => <span className="font-bold text-slate-900">{String(i.getValue())}</span> },
      { accessorKey: 'policyId', header: 'Policy' },
      { accessorKey: 'description', header: 'Incident', cell: (i) => <span className="block max-w-xs truncate">{String(i.getValue())}</span> },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (i) => <span className="px-2 py-0.5 rounded-full bg-[#fff9e6] border border-[#ffbb00] font-bold">{String(i.getValue())}</span>,
      },
      {
        id: 'approval',
        header: 'Approval Action',
        enableSorting: false,
        cell: ({ row }) =>
          row.original.stage < 4 ? (
            <button
              type="button"
              onClick={() => {
                onAdvanceClaim(row.original.id);
                recordAudit('CLAIM_STAGE_ADVANCED', row.original.id);
              }}
              className="h-8 px-3 rounded-lg bg-[#ffbb00] text-slate-900 font-bold cursor-pointer"
            >
              Advance Stage
            </button>
          ) : (
            <span className="text-emerald-700 font-bold">Settled</span>
          ),
      },
    ],
    [onAdvanceClaim],
  );

  const sampleAgents = [
    { id: 'AGT-1001', name: 'Meera Deshmukh', city: 'Pune', policies: 4, rate: `${commissionPct}%` },
    { id: 'AGT-1002', name: 'Karan Malhotra', city: 'Gurugram', policies: 1, rate: '10%' },
  ];

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Operations & Governance"
        badge="All 19 Modules Active"
        title="Admin management console"
        description="Searchable TanStack tables, live Recharts visuals, formula-safe CSV exports, approval queues, and audit logs. Connect NestJS + PostgreSQL for server-enforced RBAC."
      >
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportPoliciesCsv} className="h-10 px-4 rounded-full bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export Policies CSV
          </button>
          <button type="button" onClick={exportClaimsCsv} className="h-10 px-4 rounded-full border border-slate-300 bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export Claims CSV
          </button>
        </div>
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bento-card p-3 space-y-1 max-h-[75vh] overflow-y-auto">
          {ADMIN_MODULES.map((m) => {
            const Icon = m.icon;
            const active = moduleId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setModuleId(m.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 cursor-pointer transition-colors ${
                  active ? 'bg-slate-900 text-[#ffbb00]' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="bento-card p-4 flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers, policies, claims, products, or tickets..."
              className="flex-1 text-sm outline-none bg-transparent"
            />
          </div>

          {moduleId === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Customers', value: metrics.totalCustomers },
                  { label: 'Active Policies', value: metrics.activePolicies },
                  { label: 'Pending Renewals', value: metrics.expiringPolicies },
                  { label: 'Total Claims', value: metrics.totalClaims },
                  { label: 'Pending Claims', value: metrics.pendingClaims },
                  { label: 'Approved / Settled', value: metrics.approvedClaims },
                  { label: 'Open Tickets', value: metrics.ticketsOpen },
                  { label: 'Premium Total', value: `₹${metrics.premiumTotal.toLocaleString('en-IN')}` },
                ].map((k) => (
                  <div key={k.label} className="bento-card p-5">
                    <p className="text-[11px] font-bold uppercase text-slate-500">{k.label}</p>
                    <p className="font-display text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">{k.value}</p>
                  </div>
                ))}
              </div>
              <AdminCharts state={state} />
              <div className="rounded-2xl bg-[#fff9e6] border border-[#ffbb00]/60 p-4 text-xs text-slate-800">
                <strong>Data source note:</strong> Live aggregates and charts above are computed from the active state store. Connect PostgreSQL via <code className="px-1.5 py-0.5 bg-white rounded">GET /api/v1/admin/dashboard</code> for multi-user enterprise reporting.
              </div>
            </div>
          )}

          {moduleId === 'customers' && (
            <div className="bento-card overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="px-4 py-3 font-bold">Customer</th>
                    <th className="px-4 py-3 font-bold">Mobile</th>
                    <th className="px-4 py-3 font-bold text-center">Policies</th>
                    <th className="px-4 py-3 font-bold text-center">Claims</th>
                    <th className="px-4 py-3 font-bold text-right">Total Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customerRows.map((c) => (
                    <tr key={c.mobile}>
                      <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                      <td className="px-4 py-3">+91 {c.mobile}</td>
                      <td className="px-4 py-3 text-center">{c.policies}</td>
                      <td className="px-4 py-3 text-center">{c.claims}</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums">₹{c.premium.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {moduleId === 'employees' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newEmpName.trim()) return;
                  const code = `EMP-${105 + employees.length}`;
                  setEmployees((prev) => [{ code, name: newEmpName.trim(), department: 'Operations', role: newEmpRole, status: 'Active' }, ...prev]);
                  recordAudit('EMPLOYEE_ADDED', `${code} (${newEmpRole})`);
                  setNewEmpName('');
                }}
                className="bento-card p-5 flex flex-wrap gap-3 items-center"
              >
                <input value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)} placeholder="Employee full name" className="flex-1 min-w-[180px] h-10 px-3 rounded-xl border border-slate-300 text-xs" />
                <select value={newEmpRole} onChange={(e) => setNewEmpRole(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold">
                  <option>Insurance Manager</option>
                  <option>Sales Executive</option>
                  <option>Underwriter</option>
                  <option>Claims Manager</option>
                  <option>Claims Executive</option>
                  <option>Customer Support</option>
                  <option>Finance Executive</option>
                  <option>Operations Manager</option>
                </select>
                <button type="submit" className="h-10 px-4 rounded-xl bg-slate-900 text-[#ffbb00] text-xs font-bold cursor-pointer">Add Employee</button>
              </form>
              <div className="bento-card overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[540px]">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr><th className="px-4 py-3 font-bold">Code</th><th className="px-4 py-3 font-bold">Name</th><th className="px-4 py-3 font-bold">Department</th><th className="px-4 py-3 font-bold">Role</th><th className="px-4 py-3 font-bold">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employees.map((emp) => (
                      <tr key={emp.code}>
                        <td className="px-4 py-3 font-bold">{emp.code}</td>
                        <td className="px-4 py-3">{emp.name}</td>
                        <td className="px-4 py-3">{emp.department}</td>
                        <td className="px-4 py-3">{emp.role}</td>
                        <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold">{emp.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {moduleId === 'products' && (
            <div className="bento-card overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr><th className="px-4 py-3 font-bold">Group</th><th className="px-4 py-3 font-bold">Product Name</th><th className="px-4 py-3 font-bold">Summary</th><th className="px-4 py-3 font-bold">Category</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allCatalogRows.map((p) => (
                    <tr key={`${p.group}-${p.name}`}>
                      <td className="px-4 py-3 font-bold text-slate-600">{p.group}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">{p.subtitle}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold">{p.category}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {moduleId === 'insurers' && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Provider &amp; Integration Health</h2>
              <div className="space-y-2.5">
                {INSURER_ADAPTERS.map((a) => (
                  <div key={a.code} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{a.name} <span className="text-slate-400">({a.code})</span></p>
                      <p className="text-slate-600">{a.category} • {a.mode}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full font-bold ${a.status.includes('Active') ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {moduleId === 'quotes' && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Quotation Expiry &amp; Conversion Policy</h2>
              <p className="text-xs text-slate-600">Current active quote expiry window: <strong>{quoteExpiryHours} hours</strong>. Development quotes use indicative estimates and never fabricate insurer tariff bindings.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4"><p className="text-slate-500 font-bold uppercase">Converted Policies</p><p className="font-display text-2xl font-extrabold text-slate-900 mt-1">{state.policies.length}</p></div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4"><p className="text-slate-500 font-bold uppercase">Pricing Mode</p><p className="font-display text-base font-extrabold text-amber-700 mt-2">Estimate / Sandbox</p></div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4"><p className="text-slate-500 font-bold uppercase">API Endpoint</p><p className="font-mono text-[11px] font-bold text-slate-900 mt-2">POST /api/v1/quotes</p></div>
              </div>
            </div>
          )}

          {(moduleId === 'policies' || moduleId === 'renewals') && (
            <DataTable data={filteredPolicies} columns={policyColumns} emptyMessage="No matching policies found." />
          )}

          {moduleId === 'claims' && (
            <DataTable data={filteredClaims} columns={claimColumns} emptyMessage="No matching claims found." />
          )}

          {(moduleId === 'payments' || moduleId === 'refunds') && (
            <div className="bento-card p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                {moduleId === 'payments' ? 'Premium Ledger (Local Records)' : 'Refund Requests Queue'}
              </h2>
              {moduleId === 'payments' ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[520px]">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr><th className="px-4 py-3 font-bold">Policy</th><th className="px-4 py-3 font-bold">Base</th><th className="px-4 py-3 font-bold">GST</th><th className="px-4 py-3 font-bold text-right">Total</th><th className="px-4 py-3 font-bold">Verification</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {state.policies.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-bold">{p.id}</td>
                          <td className="px-4 py-3 tabular-nums">₹{p.basePremium.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 tabular-nums">₹{p.gstAmount.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">Local Draft (No PG Key)</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-600">No pending refund requests. Connect Razorpay credentials to trigger server-side refund reconciliation via <code>POST /api/v1/payments/webhooks/provider</code>.</p>
              )}
            </div>
          )}

          {moduleId === 'commissions' && (
            <div className="bento-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-extrabold text-slate-900">Agent Commission Ledger ({commissionPct}%)</h2>
                <button type="button" onClick={exportCommissionsCsv} className="h-9 px-3 rounded-lg bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr><th className="px-4 py-3 font-bold">Policy</th><th className="px-4 py-3 font-bold">Premium</th><th className="px-4 py-3 font-bold">Rate</th><th className="px-4 py-3 font-bold text-right">Est. Commission</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.policies.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-bold">{p.id}</td>
                      <td className="px-4 py-3 tabular-nums">₹{p.totalPremium.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">{commissionPct}%</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums">₹{Math.round((p.totalPremium * commissionPct) / 100).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {moduleId === 'tickets' && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Support Tickets Queue ({filteredTickets.length})</h2>
              {filteredTickets.map((t) => (
                <div key={t.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{t.id} — {t.subject}</p>
                    <p className="text-slate-600">{t.policyId} • Updated {t.updatedAt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold">{t.status}</span>
                    {t.status !== 'Resolved' && onResolveTicket && (
                      <button
                        type="button"
                        onClick={() => { onResolveTicket(t.id); recordAudit('TICKET_RESOLVED', t.id); }}
                        className="h-8 px-3 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {moduleId === 'reports' && (
            <div className="bento-card p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Downloadable Reports Center</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button type="button" onClick={exportPoliciesCsv} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#ffbb00] text-left cursor-pointer space-y-1">
                  <p className="font-bold text-sm text-slate-900">Policies Register</p>
                  <p className="text-xs text-slate-500">{state.policies.length} rows • Formula-safe CSV</p>
                </button>
                <button type="button" onClick={exportClaimsCsv} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#ffbb00] text-left cursor-pointer space-y-1">
                  <p className="font-bold text-sm text-slate-900">Claims Summary</p>
                  <p className="text-xs text-slate-500">{state.claims.length} rows • Formula-safe CSV</p>
                </button>
                <button type="button" onClick={exportCommissionsCsv} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#ffbb00] text-left cursor-pointer space-y-1">
                  <p className="font-bold text-sm text-slate-900">POSP Commissions</p>
                  <p className="text-xs text-slate-500">At {commissionPct}% • Formula-safe CSV</p>
                </button>
              </div>
            </div>
          )}

          {moduleId === 'cms' && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">CMS Banner &amp; Disclosure Copy</h2>
              <textarea value={announcement} onChange={(e) => setAnnouncement(e.target.value)} rows={3} className="w-full p-3 rounded-xl border border-slate-300 text-xs" />
              <button type="button" onClick={() => recordAudit('CMS_BANNER_UPDATED', 'homepage')} className="h-10 px-5 rounded-xl bg-[#ffbb00] text-slate-900 font-bold text-xs cursor-pointer">
                Save Draft
              </button>
            </div>
          )}

          {moduleId === 'notifications' && (
            <div className="bento-card p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Notification Dispatch Log</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!notifText.trim()) return;
                  setNotificationsLog((p) => [{ ts: new Date().toLocaleString('en-IN'), channel: 'In-App (Draft)', message: notifText.trim() }, ...p]);
                  recordAudit('NOTIFICATION_QUEUED', 'in-app');
                  setNotifText('');
                }}
                className="flex gap-2"
              >
                <input value={notifText} onChange={(e) => setNotifText(e.target.value)} placeholder="Compose local notification note..." className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs" />
                <button type="submit" className="h-10 px-4 rounded-xl bg-slate-900 text-[#ffbb00] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Send className="w-3.5 h-3.5" /> Queue</button>
              </form>
              <ul className="space-y-2 text-xs">
                {notificationsLog.map((n, i) => (
                  <li key={`${n.ts}-${i}`} className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap justify-between gap-2">
                    <span className="font-semibold text-slate-800">{n.message}</span>
                    <span className="text-slate-500">{n.channel} • {n.ts}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {moduleId === 'agents' && (
            <div className="bento-card p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Agent Verification Queue</h2>
              <div className="space-y-3">
                {sampleAgents.map((a) => {
                  const status = verifiedAgents[a.id] ?? 'PENDING';
                  return (
                    <div key={a.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-display font-bold text-sm text-slate-900">{a.name} ({a.id})</p>
                        <p className="text-slate-600">{a.city} • Commission: {a.rate} • Policies: {a.policies}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold">{status}</span>
                        <button type="button" onClick={() => { setVerifiedAgents((p) => ({ ...p, [a.id]: 'VERIFIED' })); recordAudit('AGENT_VERIFIED', a.id); }} className="h-8 px-3 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"><CheckCircle2 className="w-3.5 h-3.5" /> Verify</button>
                        <button type="button" onClick={() => { setVerifiedAgents((p) => ({ ...p, [a.id]: 'REJECTED' })); recordAudit('AGENT_REJECTED', a.id); }} className="h-8 px-3 rounded-lg bg-rose-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"><XCircle className="w-3.5 h-3.5" /> Reject</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {moduleId === 'audit' && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Audit Log History</h2>
              <ul className="space-y-2 text-xs">
                {auditEntries.map((entry, idx) => (
                  <li key={`${entry.ts}-${idx}`} className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap justify-between gap-2">
                    <span className="font-bold text-slate-900">{entry.action}</span>
                    <span className="text-slate-600">{entry.entity} • {entry.actor} • {entry.ts}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {moduleId === 'settings' && (
            <div className="bento-card p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900">System Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                <label className="block text-xs font-bold text-slate-700">
                  Quote Expiry Window (Hours)
                  <input type="number" min={1} max={720} value={quoteExpiryHours} onChange={(e) => setQuoteExpiryHours(Number(e.target.value) || 48)} className="w-full h-11 px-3 rounded-xl border border-slate-300 mt-1 text-sm font-semibold" />
                </label>
                <label className="block text-xs font-bold text-slate-700">
                  Default POSP Rate (%)
                  <input type="number" min={1} max={30} value={commissionPct} onChange={(e) => setCommissionPct(Math.max(1, Math.min(30, Number(e.target.value) || 12)))} className="w-full h-11 px-3 rounded-xl border border-slate-300 mt-1 text-sm font-semibold" />
                </label>
              </div>
              <button
                type="button"
                onClick={() => recordAudit('SETTINGS_UPDATED', `expiry=${quoteExpiryHours}h,comm=${commissionPct}%`)}
                className="h-10 px-5 rounded-xl bg-[#ffbb00] text-slate-900 font-bold text-xs cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
