import { useEffect, useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, Download, KeyRound, Lock, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { AppState, ClaimItem, PolicyRecord, TicketItem } from '../lib/store';
import { CATALOG_GROUPS } from '../data/insuranceData';
import { exportToCsv } from '../lib/security';
import { PageHeader } from '../components/PageHeader';
import { DataTable } from '../components/DataTable';
import { AdminCharts } from '../components/AdminCharts';
import { AdminLayout } from './layout/AdminLayout';
import { PermissionGate } from './components/PermissionGate';
import { adminApi } from './services/adminApi';
import {
  ADMIN_ROLE_LABELS,
  AdminModuleId,
  AdminRole,
  ROLE_PERMISSIONS,
  hasAdminPermission,
} from './types/admin.types';
import { Alert, BentoCard, OutlineButton, PrimaryButton } from '../components/ui';

interface AdminControlCenterProps {
  state: AppState;
  accessToken?: string;
  onAdvanceClaim: (id: string) => void;
  onRenewPolicy: (id: string) => void;
  onResolveTicket?: (id: string) => void;
}

interface IntegrationStatusItem {
  key: string;
  name: string;
  mode?: string;
  configured: boolean;
}

const DEFAULT_INTEGRATION_HEALTH: IntegrationStatusItem[] = [
  { key: 'postgres', name: 'PostgreSQL Database', mode: 'DATABASE_URL', configured: false },
  { key: 'razorpay', name: 'Razorpay Payments & Webhook', mode: 'HMAC-SHA256 + Dedup', configured: false },
  { key: 'msg91', name: 'MSG91 / Twilio SMS OTP', mode: 'Hashed OTP + Rate Limit', configured: false },
  { key: 'resend', name: 'Resend Email Service', mode: 'SMTP / API', configured: false },
  { key: 's3', name: 'Private S3 Object Storage', mode: 'Signed Download URLs', configured: false },
  { key: 'insurers', name: 'Authorized IRDAI Insurer APIs', mode: 'Provider Adapter Pattern', configured: false },
];

export function AdminControlCenter({
  state,
  accessToken,
  onAdvanceClaim,
  onRenewPolicy,
  onResolveTicket,
}: AdminControlCenterProps) {
  const [moduleId, setModuleId] = useState<AdminModuleId>('dashboard');
  const [role, setRole] = useState<AdminRole>('SUPER_ADMIN');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveMetrics, setLiveMetrics] = useState<Record<string, number> | null>(null);
  const [liveIntegrations, setLiveIntegrations] = useState<IntegrationStatusItem[] | null>(null);
  const [liveAuditLogs, setLiveAuditLogs] = useState<{ ts: string; actor: string; role: string; action: string; resource: string }[] | null>(null);
  const [verifiedAgents, setVerifiedAgents] = useState<Record<string, 'VERIFIED' | 'REJECTED'>>({});
  const [employees, setEmployees] = useState([
    { code: 'EMP-101', name: 'Riya Nair', role: 'Claims Manager', status: 'Active' },
    { code: 'EMP-102', name: 'Arjun Menon', role: 'Underwriter', status: 'Active' },
    { code: 'EMP-103', name: 'Sneha Joshi', role: 'Support Manager', status: 'Active' },
    { code: 'EMP-104', name: 'Vikram Rao', role: 'Finance Manager', status: 'Active' },
  ]);
  const [newEmpName, setNewEmpName] = useState('');
  const [commissionRate, setCommissionRate] = useState(12);
  const [quoteExpiryHours, setQuoteExpiryHours] = useState(48);
  const [cmsDraft, setCmsDraft] = useState('Indicative estimates only — configure authorized insurer API keys before live quoting.');
  const [auditLogs, setAuditLogs] = useState([
    { ts: new Date().toISOString(), actor: 'local-session', role: 'SUPER_ADMIN', action: 'ADMIN_CONTROL_CENTER_OPENED', resource: 'admin' },
  ]);

  const loadLiveAdminData = async () => {
    if (!accessToken) return;
    setLiveLoading(true);
    setLiveError(null);
    const [dashRes, intRes, auditRes] = await Promise.all([
      adminApi.getDashboard(accessToken),
      adminApi.getIntegrations(accessToken),
      adminApi.getAuditLogs(accessToken, 1, 25),
    ]);

    if (dashRes.ok && dashRes.data) {
      const normalized: Record<string, number> = {};
      for (const [k, v] of Object.entries(dashRes.data)) {
        if (typeof v === 'number') normalized[k] = v;
      }
      setLiveMetrics(normalized);
    } else if (!dashRes.ok) {
      setLiveError(dashRes.error || 'Could not load live dashboard metrics from PostgreSQL.');
    }

    if (intRes.ok && Array.isArray(intRes.data)) {
      setLiveIntegrations(intRes.data);
    }

    if (auditRes.ok && Array.isArray(auditRes.data)) {
      setLiveAuditLogs(
        auditRes.data.map((row) => {
          const r = row as Record<string, unknown>;
          return {
            ts: String(r.createdAt ?? new Date().toISOString()),
            actor: String(r.actorId ?? 'system'),
            role: String(r.actorRole ?? 'STAFF'),
            action: String(r.action ?? 'EVENT'),
            resource: String(r.entityType ?? r.resource ?? 'system'),
          };
        }),
      );
    }
    setLiveLoading(false);
  };

  useEffect(() => {
    if (accessToken) {
      void loadLiveAdminData();
    }
  }, [accessToken]);

  const recordAudit = (action: string, resource: string) => {
    setAuditLogs((prev) => [
      { ts: new Date().toISOString(), actor: 'local-admin', role, action, resource },
      ...prev,
    ]);
  };

  const metrics = useMemo(() => {
    if (liveMetrics) {
      return {
        totalCustomers: liveMetrics.totalCustomers ?? 0,
        activePolicies: liveMetrics.activePolicies ?? 0,
        expiringPolicies: liveMetrics.pendingRenewals ?? 0,
        pendingClaims: liveMetrics.pendingClaims ?? 0,
        totalClaims: liveMetrics.totalClaims ?? 0,
        openTickets: liveMetrics.pendingProposals ?? 0,
        premiumTotal: liveMetrics.premiumCollection ?? 0,
        productsCount: liveMetrics.activeProducts ?? 0,
        registeredAgents: liveMetrics.registeredAgents ?? 0,
      };
    }
    const activePolicies = state.policies.filter((p) => p.status === 'Active').length;
    const expiringPolicies = state.policies.filter((p) => p.status === 'Expiring Soon').length;
    const pendingClaims = state.claims.filter((c) => c.stage < 3).length;
    const premiumTotal = state.policies.reduce((s, p) => s + p.totalPremium, 0);
    return {
      totalCustomers: new Set(state.policies.map((p) => p.holderMobile)).size,
      activePolicies,
      expiringPolicies,
      pendingClaims,
      totalClaims: state.claims.length,
      openTickets: state.tickets.filter((t) => t.status !== 'Resolved').length,
      premiumTotal,
      productsCount: CATALOG_GROUPS.reduce((s, g) => s + g.items.length, 0),
      registeredAgents: 0,
    };
  }, [liveMetrics, state]);

  const integrationsToShow = liveIntegrations ?? DEFAULT_INTEGRATION_HEALTH;
  const auditLogsToShow = liveAuditLogs ?? auditLogs;

  const filteredPolicies = state.policies.filter((p) =>
    `${p.id} ${p.product} ${p.insuredObject} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredClaims = state.claims.filter((c) =>
    `${c.id} ${c.policyId} ${c.description} ${c.status}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredTickets = state.tickets.filter((t: TicketItem) =>
    `${t.id} ${t.subject} ${t.policyId} ${t.status}`.toLowerCase().includes(search.toLowerCase()),
  );

  const policyColumns = useMemo<ColumnDef<PolicyRecord, unknown>[]>(
    () => [
      { accessorKey: 'id', header: 'Policy ID', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { accessorKey: 'product', header: 'Product' },
      { accessorKey: 'insuredObject', header: 'Insured' },
      { accessorKey: 'validTill', header: 'Valid Till' },
      { accessorKey: 'totalPremium', header: 'Premium', cell: (i) => <span className="font-bold tabular-nums">₹{Number(i.getValue()).toLocaleString('en-IN')}</span> },
      { accessorKey: 'status', header: 'Status' },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) =>
          hasAdminPermission(role, 'operations:view') ? (
            <button
              type="button"
              disabled={role === 'AUDITOR'}
              onClick={() => { onRenewPolicy(row.original.id); recordAudit('POLICY_RENEWED', row.original.id); }}
              className="h-8 rounded-lg bg-navy px-3 text-xs font-bold text-primary disabled:opacity-40 cursor-pointer"
            >
              Renew
            </button>
          ) : null,
      },
    ],
    [role, onRenewPolicy],
  );

  const claimColumns = useMemo<ColumnDef<ClaimItem, unknown>[]>(
    () => [
      { accessorKey: 'id', header: 'Claim ID', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { accessorKey: 'policyId', header: 'Policy' },
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'updatedAt', header: 'Updated' },
      {
        id: 'action',
        header: 'Approval',
        enableSorting: false,
        cell: ({ row }) =>
          row.original.stage < 4 && hasAdminPermission(role, 'claims:approve') ? (
            <button
              type="button"
              onClick={() => { onAdvanceClaim(row.original.id); recordAudit('CLAIM_STATUS_ADVANCED', row.original.id); }}
              className="h-8 rounded-lg bg-primary px-3 text-xs font-bold text-navy cursor-pointer"
            >
              Advance
            </button>
          ) : (
            <span className="text-xs text-muted">{row.original.stage >= 4 ? 'Settled' : 'View Only'}</span>
          ),
      },
    ],
    [role, onAdvanceClaim],
  );

  const exportPolicies = () => {
    exportToCsv(
      'quickcover-admin-policies.csv',
      ['Policy ID', 'Product', 'Category', 'Insured', 'Valid Till', 'Premium', 'Status'],
      state.policies.map((p) => [p.id, p.product, p.category, p.insuredObject, p.validTill, p.totalPremium, p.status]),
    );
    recordAudit('REPORT_EXPORTED_POLICIES', 'policies.csv');
  };

  const exportClaims = () => {
    exportToCsv(
      'quickcover-admin-claims.csv',
      ['Claim ID', 'Policy ID', 'Status', 'Updated'],
      state.claims.map((c) => [c.id, c.policyId, c.status, c.updatedAt]),
    );
    recordAudit('REPORT_EXPORTED_CLAIMS', 'claims.csv');
  };

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Phase 5 · Control Center"
        badge={ADMIN_ROLE_LABELS[role]}
        title="Admin management console"
        description="Unified Super Admin and Organization Admin platform covering 7 operational groups, RBAC matrix, financial reports, integration health, and append-only audit trails."
      >
        <div className="flex flex-wrap gap-2">
          <PrimaryButton size="sm" onClick={exportPolicies} leftIcon={<Download className="h-3.5 w-3.5" />}>
            Export Policies CSV
          </PrimaryButton>
          <OutlineButton size="sm" onClick={exportClaims} leftIcon={<Download className="h-3.5 w-3.5" />}>
            Export Claims CSV
          </OutlineButton>
        </div>
      </PageHeader>

      <AdminLayout
        active={moduleId}
        onSelect={setModuleId}
        role={role}
        onRoleChange={(r) => { setRole(r); recordAudit('ROLE_VIEW_SWITCHED', r); }}
        search={search}
        onSearchChange={setSearch}
      >
        <Alert tone={liveMetrics ? 'success' : 'info'} title={liveMetrics ? 'Connected to PostgreSQL API' : 'Security & Data Source Notice'}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {liveMetrics
                ? 'Displaying live database-backed metrics, integration health flags, and audit records from /api/v1/admin/*.'
                : 'Every endpoint under /api/v1/admin/* enforces server-side RBAC. Integration secrets are never returned to the browser.'}
            </span>
            {accessToken && (
              <button
                type="button"
                disabled={liveLoading}
                onClick={() => void loadLiveAdminData()}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 text-[11px] font-bold text-heading"
              >
                <RefreshCw className={`h-3 w-3 ${liveLoading ? 'animate-spin' : ''}`} />
                {liveLoading ? 'Syncing…' : 'Sync Live DB'}
              </button>
            )}
          </div>
        </Alert>
        {liveError && <Alert tone="danger">{liveError}</Alert>}

        {(moduleId === 'dashboard' || moduleId === 'analytics') && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-heading">Insurance Operations Overview</h2>
              <div className="flex gap-1.5">
                {(['7d', '30d', '90d', '12m'] as const).map((p) => (
                  <button key={p} type="button" onClick={() => setPeriod(p)} className={`h-8 rounded-full border px-3 text-xs font-bold cursor-pointer ${period === p ? 'border-navy bg-navy text-primary' : 'border-border bg-surface text-body'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Total Customers', metrics.totalCustomers],
                ['Active Policies', metrics.activePolicies],
                ['Claims Under Review', metrics.pendingClaims],
                ['Upcoming Renewals', metrics.expiringPolicies],
                ['Active Products', metrics.productsCount],
                ['Registered Agents', metrics.registeredAgents],
                ['Open Tickets', metrics.openTickets],
                ['Verified Premium', `₹${metrics.premiumTotal.toLocaleString('en-IN')}`],
              ].map(([label, value]) => (
                <BentoCard key={String(label)} padding="md">
                  <p className="text-[11px] font-bold uppercase text-muted">{label}</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-heading tabular-nums">{value}</p>
                </BentoCard>
              ))}
            </div>
            <AdminCharts state={state} />
          </div>
        )}

        {moduleId === 'customers' && (
          <PermissionGate role={role} permission="customers:manage">
            <BentoCard padding="md" className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="border-b border-border text-muted">
                  <tr><th className="py-3 pr-4">Mobile (Masked)</th><th className="py-3 px-4">Policies</th><th className="py-3 px-4">Claims</th><th className="py-3 pl-4 text-right">Premium</th></tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {Array.from(new Set(state.policies.map((p) => p.holderMobile))).map((mob) => {
                    const pols = state.policies.filter((p) => p.holderMobile === mob);
                    return (
                      <tr key={mob}>
                        <td className="py-3 pr-4 font-bold text-heading">+91 ••••••{mob.slice(-4)}</td>
                        <td className="py-3 px-4">{pols.length}</td>
                        <td className="py-3 px-4">{state.claims.length}</td>
                        <td className="py-3 pl-4 text-right font-bold tabular-nums">₹{pols.reduce((s, p) => s + p.totalPremium, 0).toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </BentoCard>
          </PermissionGate>
        )}

        {(moduleId === 'employees' || moduleId === 'administrators') && (
          <PermissionGate role={role} permission={moduleId === 'administrators' ? 'roles:manage' : 'employees:manage'}>
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newEmpName.trim()) return;
                  const code = `EMP-${105 + employees.length}`;
                  setEmployees((prev) => [{ code, name: newEmpName.trim(), role: 'Insurance Manager', status: 'Active' }, ...prev]);
                  recordAudit('EMPLOYEE_CREATED', code);
                  setNewEmpName('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)} placeholder="New employee full name" className="h-10 flex-1 min-w-[200px] rounded-xl border border-border px-3 text-xs bg-surface" />
                <PrimaryButton size="sm" type="submit">Add Employee</PrimaryButton>
              </form>
              <BentoCard padding="md" className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-xs">
                  <thead className="border-b border-border text-muted"><tr><th className="py-3">Code</th><th className="py-3">Name</th><th className="py-3">Role</th><th className="py-3">Status</th></tr></thead>
                  <tbody className="divide-y divide-border/60">
                    {employees.map((e) => (
                      <tr key={e.code}><td className="py-3 font-bold">{e.code}</td><td className="py-3">{e.name}</td><td className="py-3">{e.role}</td><td className="py-3 text-emerald-700 font-bold">{e.status}</td></tr>
                    ))}
                  </tbody>
                </table>
              </BentoCard>
            </div>
          </PermissionGate>
        )}

        {moduleId === 'agents' && (
          <PermissionGate role={role} permission="agents:manage">
            <div className="space-y-3">
              {[{ id: 'AGT-1001', name: 'Meera Deshmukh', city: 'Pune' }, { id: 'AGT-1002', name: 'Karan Malhotra', city: 'Gurugram' }].map((a) => (
                <BentoCard key={a.id} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-heading">{a.name} ({a.id})</p>
                    <p className="text-muted">{a.city} • Status: {verifiedAgents[a.id] ?? 'PENDING'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setVerifiedAgents((p) => ({ ...p, [a.id]: 'VERIFIED' })); recordAudit('AGENT_VERIFIED', a.id); }} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 font-bold text-white"><CheckCircle2 className="h-3.5 w-3.5" /> Verify</button>
                    <button type="button" onClick={() => { setVerifiedAgents((p) => ({ ...p, [a.id]: 'REJECTED' })); recordAudit('AGENT_REJECTED', a.id); }} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-rose-600 px-3 font-bold text-white"><XCircle className="h-3.5 w-3.5" /> Reject</button>
                  </div>
                </BentoCard>
              ))}
            </div>
          </PermissionGate>
        )}

        {moduleId === 'roles' && (
          <BentoCard padding="lg" className="space-y-4 overflow-x-auto">
            <h2 className="font-display text-lg font-extrabold text-heading inline-flex items-center gap-2"><KeyRound className="h-4 w-4 text-brand-deep" /> Role-Permission Matrix</h2>
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border text-muted">
                <tr><th className="py-2 pr-4">Role</th><th className="py-2">Permissions Granted</th></tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {(Object.keys(ROLE_PERMISSIONS) as AdminRole[]).map((r) => (
                  <tr key={r}>
                    <td className="py-3 pr-4 font-bold text-heading whitespace-nowrap">{ADMIN_ROLE_LABELS[r]}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {ROLE_PERMISSIONS[r].map((perm) => (
                          <span key={perm} className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-semibold">{perm}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </BentoCard>
        )}

        {(moduleId === 'policies' || moduleId === 'renewals') && (
          <DataTable data={filteredPolicies} columns={policyColumns} emptyMessage="No matching policies." />
        )}

        {moduleId === 'claims' && (
          <DataTable data={filteredClaims} columns={claimColumns} emptyMessage="No matching claims." />
        )}

        {(moduleId === 'products' || moduleId === 'quotes' || moduleId === 'proposals' || moduleId === 'underwriting') && (
          <BentoCard padding="lg" className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-heading capitalize">{moduleId} Operations</h2>
            <p className="text-xs text-muted">
              Connected to PostgreSQL models and REST endpoints under <code>/api/v1/admin/{moduleId}</code>. Displaying {CATALOG_GROUPS.reduce((s, g) => s + g.items.length, 0)} catalog products and {state.policies.length} active policy drafts in local preview.
            </p>
          </BentoCard>
        )}

        {(moduleId === 'payments' || moduleId === 'refunds' || moduleId === 'reconciliation' || moduleId === 'commissions' || moduleId === 'reports') && (
          <PermissionGate role={role} permission="finance:view">
            <BentoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-extrabold text-heading capitalize">{moduleId} Center</h2>
                <OutlineButton size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={exportPolicies}>Export CSV</OutlineButton>
              </div>
              <p className="text-xs text-muted">
                Gross premium tracked: <strong>₹{metrics.premiumTotal.toLocaleString('en-IN')}</strong> • Default POSP rate: <strong>{commissionRate}%</strong> (₹{Math.round((metrics.premiumTotal * commissionRate) / 100).toLocaleString('en-IN')}). Live gateway verification requires Razorpay webhook keys on the backend.
              </p>
            </BentoCard>
          </PermissionGate>
        )}

        {moduleId === 'tickets' && (
          <PermissionGate role={role} permission="support:manage">
            <div className="space-y-3">
              {filteredTickets.map((t) => (
                <BentoCard key={t.id} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div><p className="font-bold text-heading">{t.id} — {t.subject}</p><p className="text-muted">{t.policyId} • {t.status}</p></div>
                  {t.status !== 'Resolved' && onResolveTicket && (
                    <PrimaryButton size="sm" onClick={() => { onResolveTicket(t.id); recordAudit('TICKET_RESOLVED', t.id); }}>Mark Resolved</PrimaryButton>
                  )}
                </BentoCard>
              ))}
            </div>
          </PermissionGate>
        )}

        {(moduleId === 'insurers' || moduleId === 'integrations') && (
          <PermissionGate role={role} permission="integrations:manage">
            <div className="space-y-3">
              {integrationsToShow.map((item) => (
                <BentoCard key={item.key} padding="md" className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-heading">{item.name}</p>
                    <p className="text-muted">{item.mode || 'Backend adapter'} • Secret keys never exposed to frontend</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-bold ${
                      item.configured ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.configured ? 'Configured' : 'Awaiting Env Keys'}
                  </span>
                </BentoCard>
              ))}
            </div>
          </PermissionGate>
        )}

        {moduleId === 'cms' && (
          <PermissionGate role={role} permission="cms:manage">
            <BentoCard padding="lg" className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-heading">CMS Draft Editor</h2>
              <textarea rows={3} value={cmsDraft} onChange={(e) => setCmsDraft(e.target.value)} className="w-full rounded-xl border border-border p-3 text-xs" />
              <PrimaryButton size="sm" onClick={() => recordAudit('CMS_DRAFT_SAVED', 'homepage')}>Save Revision</PrimaryButton>
            </BentoCard>
          </PermissionGate>
        )}

        {(moduleId === 'audit' || moduleId === 'activity') && (
          <PermissionGate role={role} permission="audit:view">
            <BentoCard padding="lg" className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-heading">Append-Only Audit Trail</h2>
              <ul className="space-y-2 text-xs">
                {auditLogsToShow.length === 0 ? (
                  <li className="rounded-xl border border-border bg-background px-4 py-3 text-muted">No audit events recorded yet.</li>
                ) : (
                  auditLogsToShow.map((a, idx) => (
                    <li key={`${a.ts}-${idx}`} className="flex flex-wrap justify-between gap-2 rounded-xl border border-border bg-background px-4 py-2.5">
                      <span className="font-bold text-heading">{a.action}</span>
                      <span className="text-muted">{a.role} • {a.resource} • {a.ts}</span>
                    </li>
                  ))
                )}
              </ul>
            </BentoCard>
          </PermissionGate>
        )}

        {(moduleId === 'orgSettings' || moduleId === 'systemSettings' || moduleId === 'security') && (
          <PermissionGate role={role} permission="settings:manage">
            <BentoCard padding="lg" className="space-y-4 max-w-xl">
              <h2 className="font-display text-lg font-extrabold text-heading inline-flex items-center gap-2">
                {moduleId === 'security' ? <Lock className="h-4 w-4 text-brand-deep" /> : <ShieldCheck className="h-4 w-4 text-brand-deep" />}
                {moduleId === 'security' ? 'Security & MFA Policy' : 'Platform Settings'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="font-bold text-heading">Quote Expiry (Hours)<input type="number" min={1} max={720} value={quoteExpiryHours} onChange={(e) => setQuoteExpiryHours(Number(e.target.value) || 48)} className="mt-1 h-10 w-full rounded-xl border border-border px-3" /></label>
                <label className="font-bold text-heading">Default POSP Rate (%)<input type="number" min={1} max={30} value={commissionRate} onChange={(e) => setCommissionRate(Number(e.target.value) || 12)} className="mt-1 h-10 w-full rounded-xl border border-border px-3" /></label>
              </div>
              <PrimaryButton size="sm" onClick={() => recordAudit('SETTINGS_UPDATED', `expiry=${quoteExpiryHours}h,rate=${commissionRate}%`)}>Save Policy</PrimaryButton>
            </BentoCard>
          </PermissionGate>
        )}

        {['notifications', 'feedback', 'documents'].includes(moduleId) && (
          <BentoCard padding="lg" className="space-y-2">
            <h2 className="font-display text-lg font-extrabold text-heading capitalize">{moduleId}</h2>
            <p className="text-xs text-muted">Live records synchronize via NestJS APIs and private S3 storage once PostgreSQL &amp; provider credentials are configured.</p>
          </BentoCard>
        )}
      </AdminLayout>
    </div>
  );
}
