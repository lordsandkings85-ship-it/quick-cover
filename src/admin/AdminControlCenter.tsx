import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from '../lib/store';
import { useUiStore } from '../lib/uiStore';
import { adminApi } from './services/adminApi';
import { AdminModuleId, AdminRole } from './types/admin.types';
import { AdminLayout } from './layout/AdminLayout';
import { InspectorRecord, exportRowsToCsv, readStr } from './components/AdminDataHelpers';
import { AdminRecordDrawer } from './components/AdminRecordDrawer';
import { AdminOverviewStats, AdminOverviewView } from './components/AdminOverviewView';
import {
  AdminDirectoryViews,
  AgentDirectoryEntry,
  StaffDirectoryEntry,
} from './components/AdminDirectoryViews';
import { AdminInsuranceOpsViews } from './components/AdminInsuranceOpsViews';
import { AdminFinanceGovernanceViews } from './components/AdminFinanceGovernanceViews';

interface AdminControlCenterProps {
  state: AppState;
  accessToken?: string | null;
  onAdvanceClaim: (id: string) => void;
  onRenewPolicy: (id: string) => void;
  onResolveTicket?: (id: string) => void;
}

const INITIAL_EMPLOYEES: StaffDirectoryEntry[] = [
  { id: 'EMP-101', name: 'Ananya Verma', email: 'ananya.verma@quickcover.internal', department: 'Claims', role: 'CLAIMS_MANAGER', status: 'Active' },
  { id: 'EMP-102', name: 'Rohan Nair', email: 'rohan.nair@quickcover.internal', department: 'Underwriting', role: 'INSURANCE_MANAGER', status: 'Active' },
  { id: 'EMP-103', name: 'Priya Menon', email: 'priya.menon@quickcover.internal', department: 'Finance', role: 'FINANCE_MANAGER', status: 'Active' },
  { id: 'EMP-104', name: 'Vikram Kulkarni', email: 'vikram.kulkarni@quickcover.internal', department: 'Support', role: 'SUPPORT_MANAGER', status: 'Active' },
];

const INITIAL_AGENTS: AgentDirectoryEntry[] = [
  { id: 'AGT-201', name: 'Meera & Associates Risk Advisors', license: 'POSP-IRDAI-8812', city: 'Bengaluru', policiesSold: 42, status: 'Verified' },
  { id: 'AGT-202', name: 'Karan Kapoor Insurance Desk', license: 'POSP-IRDAI-9045', city: 'Pune', policiesSold: 19, status: 'Verified' },
  { id: 'AGT-203', name: 'Suresh Shetty Advisors', license: 'POSP-IRDAI-9210', city: 'Mumbai', policiesSold: 0, status: 'Pending KYC' },
];

const DEFAULT_INTEGRATIONS: { key: string; name: string; configured: boolean }[] = [
  { key: 'razorpay', name: 'Razorpay Payments', configured: false },
  { key: 'razorpay_webhook', name: 'Razorpay Webhook Secret', configured: false },
  { key: 'msg91', name: 'MSG91 SMS OTP', configured: false },
  { key: 'resend', name: 'Resend Email', configured: false },
  { key: 's3_storage', name: 'Private S3 Storage', configured: false },
  { key: 'postgres', name: 'PostgreSQL Database', configured: false },
];

export function AdminControlCenter({
  state,
  accessToken,
  onAdvanceClaim,
  onRenewPolicy,
  onResolveTicket,
}: AdminControlCenterProps) {
  const dark = useUiStore((s) => s.theme === 'dark');
  const toggleDark = useUiStore((s) => s.toggleTheme);

  const [moduleId, setModuleId] = useState<AdminModuleId>('dashboard');
  const [activeRole, setActiveRole] = useState<AdminRole>('SUPER_ADMIN');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [inspectorRecord, setInspectorRecord] = useState<InspectorRecord | null>(null);

  // Live backend snapshots (populated when accessToken & PostgreSQL are online)
  const [apiDashboard, setApiDashboard] = useState<Record<string, unknown> | null>(null);
  const [apiCustomers, setApiCustomers] = useState<Record<string, unknown>[]>([]);
  const [apiEmployees, setApiEmployees] = useState<Record<string, unknown>[]>([]);
  const [apiAgents, setApiAgents] = useState<Record<string, unknown>[]>([]);
  const [apiRoles, setApiRoles] = useState<Record<string, unknown>[]>([]);
  const [apiProducts, setApiProducts] = useState<Record<string, unknown>[]>([]);
  const [apiInsurers, setApiInsurers] = useState<Record<string, unknown>[]>([]);
  const [apiQuotes, setApiQuotes] = useState<Record<string, unknown>[]>([]);
  const [apiProposals, setApiProposals] = useState<Record<string, unknown>[]>([]);
  const [apiUnderwriting, setApiUnderwriting] = useState<Record<string, unknown>[]>([]);
  const [apiPolicies, setApiPolicies] = useState<Record<string, unknown>[]>([]);
  const [apiClaims, setApiClaims] = useState<Record<string, unknown>[]>([]);
  const [apiPayments, setApiPayments] = useState<Record<string, unknown>[]>([]);
  const [apiRefunds, setApiRefunds] = useState<Record<string, unknown>[]>([]);
  const [apiCommissions, setApiCommissions] = useState<Record<string, unknown>[]>([]);
  const [apiTickets, setApiTickets] = useState<Record<string, unknown>[]>([]);
  const [apiSettings, setApiSettings] = useState<Record<string, unknown>[]>([]);
  const [integrations, setIntegrations] = useState(DEFAULT_INTEGRATIONS);
  const [apiAuditLogs, setApiAuditLogs] = useState<Record<string, unknown>[]>([]);

  // Local interactive rosters & audit feed when DB is offline
  const [localEmployees, setLocalEmployees] = useState<StaffDirectoryEntry[]>(INITIAL_EMPLOYEES);
  const [localAgents, setLocalAgents] = useState<AgentDirectoryEntry[]>(INITIAL_AGENTS);
  const [localAuditLogs, setLocalAuditLogs] = useState<Record<string, unknown>[]>([
    {
      id: 'AUD-INIT-01',
      action: 'PORTAL_SESSION_INITIALIZED',
      actorRole: 'SUPER_ADMIN',
      entityType: 'AdminConsole',
      createdAt: new Date().toISOString(),
    },
  ]);

  const appendLocalAudit = (action: string, entityType: string) => {
    setLocalAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        action,
        actorRole: activeRole,
        entityType,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const syncLiveAdminData = useCallback(async () => {
    const token = accessToken?.trim();
    if (!token) {
      setDbConnected(false);
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        adminApi.getDashboard(token),
        adminApi.getIntegrations(token),
        adminApi.getAuditLogs(token, 1, 25),
        adminApi.listCustomers(token, 1, 25),
        adminApi.listEmployees(token),
        adminApi.listAgents(token),
        adminApi.listRoles(token),
        adminApi.listInsurers(token),
        adminApi.listProducts(token),
        adminApi.listQuotes(token),
        adminApi.listProposals(token),
        adminApi.listUnderwriting(token),
        adminApi.listPolicies(token),
        adminApi.listClaims(token),
        adminApi.listPayments(token),
        adminApi.listRefunds(token),
        adminApi.listCommissions(token),
        adminApi.listTickets(token),
        adminApi.getSettings(token),
      ]);

      const readList = (idx: number): Record<string, unknown>[] => {
        const res = results[idx];
        if (res.status !== 'fulfilled') return [];
        const payload = res.value as { ok?: boolean; data?: unknown };
        if (payload?.ok && Array.isArray(payload.data)) {
          return payload.data as Record<string, unknown>[];
        }
        return [];
      };

      const dashRes = results[0];
      if (dashRes.status === 'fulfilled' && dashRes.value.ok && dashRes.value.data) {
        setApiDashboard(dashRes.value.data);
        setDbConnected(true);
      } else {
        setDbConnected(false);
      }

      const intgRes = results[1];
      if (intgRes.status === 'fulfilled' && intgRes.value.ok && Array.isArray(intgRes.value.data)) {
        setIntegrations(intgRes.value.data as { key: string; name: string; configured: boolean }[]);
      }

      setApiAuditLogs(readList(2));
      setApiCustomers(readList(3));
      setApiEmployees(readList(4));
      setApiAgents(readList(5));
      setApiRoles(readList(6));
      setApiInsurers(readList(7));
      setApiProducts(readList(8));
      setApiQuotes(readList(9));
      setApiProposals(readList(10));
      setApiUnderwriting(readList(11));
      setApiPolicies(readList(12));
      setApiClaims(readList(13));
      setApiPayments(readList(14));
      setApiRefunds(readList(15));
      setApiCommissions(readList(16));
      setApiTickets(readList(17));
      setApiSettings(readList(18));
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void syncLiveAdminData();
  }, [syncLiveAdminData]);

  const overviewStats: AdminOverviewStats = useMemo(() => {
    const localPremium = state.policies.reduce((s, p) => s + (p.totalPremium || p.basePremium || 0), 0);
    return {
      totalCustomers: Number(apiDashboard?.totalCustomers ?? (state.policies.length || 0)),
      activeCustomers: Number(apiDashboard?.activeCustomers ?? (state.policies.length || 0)),
      totalPolicies: Number(apiDashboard?.totalPolicies ?? state.policies.length),
      activePolicies: Number(apiDashboard?.activePolicies ?? state.policies.filter((p) => p.status === 'Active').length),
      expiredPolicies: Number(apiDashboard?.expiredPolicies ?? 0),
      pendingRenewals: Number(apiDashboard?.pendingRenewals ?? state.policies.filter((p) => p.status === 'Expiring Soon').length),
      totalClaims: Number(apiDashboard?.totalClaims ?? state.claims.length),
      pendingClaims: Number(apiDashboard?.pendingClaims ?? state.claims.filter((c) => c.status !== 'Settled').length),
      approvedClaims: Number(apiDashboard?.approvedClaims ?? state.claims.filter((c) => c.status === 'Approved' || c.status === 'Settled').length),
      successfulPayments: Number(apiDashboard?.successfulPayments ?? state.policies.length),
      pendingPayments: Number(apiDashboard?.pendingPayments ?? 0),
      pendingProposals: Number(apiDashboard?.pendingProposals ?? apiProposals.length),
      activeProducts: Number(apiDashboard?.activeProducts ?? 7),
      registeredAgents: Number(apiDashboard?.registeredAgents ?? localAgents.length),
      premiumCollection: Number(apiDashboard?.premiumCollection ?? localPremium),
    };
  }, [apiDashboard, apiProposals.length, localAgents.length, state.claims, state.policies]);

  const combinedAudit = apiAuditLogs.length > 0 ? apiAuditLogs : localAuditLogs;

  const moduleCounts: Partial<Record<AdminModuleId, number>> = {
    customers: overviewStats.totalCustomers,
    employees: apiEmployees.length > 0 ? apiEmployees.length : localEmployees.length,
    agents: overviewStats.registeredAgents,
    policies: overviewStats.totalPolicies,
    claims: overviewStats.pendingClaims,
    renewals: overviewStats.pendingRenewals,
    tickets: apiTickets.length > 0 ? apiTickets.length : state.tickets.filter((t) => t.status !== 'Resolved').length,
    payments: apiPayments.length,
    audit: combinedAudit.length,
  };

  const handleExportPolicies = () => {
    exportRowsToCsv(
      'quickcover-policies.csv',
      ['Policy ID', 'Category', 'Product', 'Insured Object', 'Premium INR', 'Expiry', 'Status'],
      state.policies.map((p) => [p.id, p.category, p.product, p.insuredObject, p.totalPremium, p.validTill, p.status]),
    );
    appendLocalAudit('EXPORT_POLICIES_CSV', 'PolicyLedger');
  };

  const handleExportClaims = () => {
    exportRowsToCsv(
      'quickcover-claims.csv',
      ['Claim ID', 'Policy ID', 'Type', 'Status', 'Description', 'Updated At'],
      state.claims.map((c) => [c.id, c.policyId, c.policyType, c.status, c.description, c.updatedAt]),
    );
    appendLocalAudit('EXPORT_CLAIMS_CSV', 'ClaimsLedger');
  };

  const handleExportPayments = () => {
    exportRowsToCsv(
      'quickcover-payments.csv',
      ['Payment ID', 'Gateway Order ID', 'Amount INR', 'Status', 'Created At'],
      apiPayments.map((p) => [readStr(p, 'id'), readStr(p, 'gatewayOrderId'), readStr(p, 'amount', '0'), readStr(p, 'status'), readStr(p, 'createdAt')]),
    );
    appendLocalAudit('EXPORT_PAYMENTS_CSV', 'PaymentLedger');
  };

  const handleExportAudit = () => {
    exportRowsToCsv(
      'quickcover-audit-logs.csv',
      ['Event ID', 'Action', 'Actor Role', 'Entity Type', 'Timestamp'],
      combinedAudit.map((a) => [readStr(a, 'id'), readStr(a, 'action'), readStr(a, 'actorRole'), readStr(a, 'entityType'), readStr(a, 'createdAt')]),
    );
  };

  const handleActiveCsvExport = () => {
    if (moduleId === 'claims') return handleExportClaims();
    if (moduleId === 'payments' || moduleId === 'reconciliation') return handleExportPayments();
    if (moduleId === 'audit' || moduleId === 'activity') return handleExportAudit();
    return handleExportPolicies();
  };

  const handleSelectModule = (id: AdminModuleId) => {
    setModuleId(id);
    setSearchQuery('');
  };

  return (
    <AdminLayout
      activeModule={moduleId}
      onSelectModule={handleSelectModule}
      activeRole={activeRole}
      onChangeRole={(role) => {
        setActiveRole(role);
        appendLocalAudit(`SWITCH_ROLE_VIEW_${role}`, 'RBAC');
      }}
      dark={dark}
      onToggleDark={toggleDark}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onRefresh={() => void syncLiveAdminData()}
      onExportCsv={handleActiveCsvExport}
      loading={loading}
      dbConnected={dbConnected}
      moduleCounts={moduleCounts}
    >
      {moduleId === 'dashboard' && (
        <AdminOverviewView
          state={state}
          stats={overviewStats}
          dbConnected={dbConnected}
          dark={dark}
          activeRole={activeRole}
          auditEntries={combinedAudit}
          onSelectModule={handleSelectModule}
          onAdvanceClaim={(id) => {
            onAdvanceClaim(id);
            appendLocalAudit(`ADVANCE_CLAIM_${id}`, 'Claim');
          }}
          onRenewPolicy={(id) => {
            onRenewPolicy(id);
            appendLocalAudit(`RENEW_POLICY_${id}`, 'Policy');
          }}
        />
      )}

      {(moduleId === 'customers' ||
        moduleId === 'employees' ||
        moduleId === 'agents' ||
        moduleId === 'administrators' ||
        moduleId === 'roles') && (
        <AdminDirectoryViews
          moduleId={moduleId}
          activeRole={activeRole}
          searchQuery={searchQuery}
          dbConnected={dbConnected}
          localPolicies={state.policies}
          apiCustomers={apiCustomers}
          apiEmployees={apiEmployees}
          apiAgents={apiAgents}
          apiRoles={apiRoles}
          localEmployees={localEmployees}
          localAgents={localAgents}
          onRegisterEmployee={(payload) => {
            const newId = `EMP-${105 + localEmployees.length}`;
            setLocalEmployees((prev) => [{ id: newId, ...payload, status: 'Active' }, ...prev]);
            appendLocalAudit(`PROVISION_EMPLOYEE_${newId}`, 'Employee');
          }}
          onToggleEmployeeStatus={(id) => {
            setLocalEmployees((prev) =>
              prev.map((e) => (e.id === id ? { ...e, status: e.status === 'Active' ? 'Suspended' : 'Active' } : e)),
            );
            appendLocalAudit(`TOGGLE_EMPLOYEE_${id}`, 'Employee');
          }}
          onRegisterAgent={(payload) => {
            const newId = `AGT-${204 + localAgents.length}`;
            setLocalAgents((prev) => [{ id: newId, ...payload, policiesSold: 0, status: 'Pending KYC' }, ...prev]);
            appendLocalAudit(`REGISTER_AGENT_${newId}`, 'Agent');
          }}
          onUpdateAgentStatus={(id, status) => {
            setLocalAgents((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
            appendLocalAudit(`AGENT_STATUS_${id}_${status.toUpperCase()}`, 'Agent');
          }}
          onInspectRecord={setInspectorRecord}
        />
      )}

      {(moduleId === 'analytics' ||
        moduleId === 'products' ||
        moduleId === 'insurers' ||
        moduleId === 'quotes' ||
        moduleId === 'proposals' ||
        moduleId === 'underwriting' ||
        moduleId === 'policies' ||
        moduleId === 'claims' ||
        moduleId === 'renewals') && (
        <AdminInsuranceOpsViews
          moduleId={moduleId}
          activeRole={activeRole}
          searchQuery={searchQuery}
          dbConnected={dbConnected}
          dark={dark}
          policies={state.policies}
          claims={state.claims}
          apiProducts={apiProducts}
          apiInsurers={apiInsurers}
          apiQuotes={apiQuotes}
          apiProposals={apiProposals}
          apiUnderwriting={apiUnderwriting}
          apiPolicies={apiPolicies}
          apiClaims={apiClaims}
          onAdvanceClaim={(id) => {
            onAdvanceClaim(id);
            appendLocalAudit(`ADVANCE_CLAIM_${id}`, 'Claim');
          }}
          onRenewPolicy={(id) => {
            onRenewPolicy(id);
            appendLocalAudit(`RENEW_POLICY_${id}`, 'Policy');
          }}
          onInspectRecord={setInspectorRecord}
        />
      )}

      {(moduleId === 'payments' ||
        moduleId === 'refunds' ||
        moduleId === 'reconciliation' ||
        moduleId === 'commissions' ||
        moduleId === 'tickets' ||
        moduleId === 'notifications' ||
        moduleId === 'feedback' ||
        moduleId === 'documents' ||
        moduleId === 'cms' ||
        moduleId === 'reports' ||
        moduleId === 'audit' ||
        moduleId === 'orgSettings' ||
        moduleId === 'systemSettings' ||
        moduleId === 'integrations' ||
        moduleId === 'security' ||
        moduleId === 'activity') && (
        <AdminFinanceGovernanceViews
          moduleId={moduleId}
          activeRole={activeRole}
          searchQuery={searchQuery}
          dbConnected={dbConnected}
          state={state}
          apiPayments={apiPayments}
          apiRefunds={apiRefunds}
          apiCommissions={apiCommissions}
          apiTickets={apiTickets}
          apiSettings={apiSettings}
          integrations={integrations}
          auditEntries={combinedAudit}
          onResolveTicket={
            onResolveTicket
              ? (id) => {
                  onResolveTicket(id);
                  appendLocalAudit(`RESOLVE_TICKET_${id}`, 'SupportTicket');
                }
              : undefined
          }
          onExportPoliciesCsv={handleExportPolicies}
          onExportClaimsCsv={handleExportClaims}
          onExportPaymentsCsv={handleExportPayments}
          onExportAuditCsv={handleExportAudit}
          onInspectRecord={setInspectorRecord}
        />
      )}

      <AdminRecordDrawer record={inspectorRecord} onClose={() => setInspectorRecord(null)} />
    </AdminLayout>
  );
}
