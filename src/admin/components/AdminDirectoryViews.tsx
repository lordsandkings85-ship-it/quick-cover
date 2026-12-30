import { FormEvent, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, KeyRound, Plus, ShieldCheck } from 'lucide-react';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/ui';
import { PolicyRecord } from '../../lib/store';
import {
  ADMIN_ROLE_LABELS,
  AdminModuleId,
  AdminPermission,
  AdminRole,
  ROLE_PERMISSIONS,
} from '../types/admin.types';
import {
  InspectorRecord,
  formatShortDate,
  maskEmail,
  maskPhone,
  matchesSearch,
  readNestedStr,
  readStr,
} from './AdminDataHelpers';
import { PermissionGate } from './PermissionGate';

export interface StaffDirectoryEntry {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: 'Active' | 'Suspended';
}

export interface AgentDirectoryEntry {
  id: string;
  name: string;
  license: string;
  city: string;
  policiesSold: number;
  status: 'Verified' | 'Pending KYC' | 'Suspended';
}

interface AdminDirectoryViewsProps {
  moduleId: Extract<AdminModuleId, 'customers' | 'employees' | 'agents' | 'administrators' | 'roles'>;
  activeRole: AdminRole;
  searchQuery: string;
  dbConnected: boolean;
  localPolicies: PolicyRecord[];
  apiCustomers: Record<string, unknown>[];
  apiEmployees: Record<string, unknown>[];
  apiAgents: Record<string, unknown>[];
  apiRoles: Record<string, unknown>[];
  localEmployees: StaffDirectoryEntry[];
  localAgents: AgentDirectoryEntry[];
  onRegisterEmployee: (payload: { name: string; email: string; department: string; role: string }) => void;
  onToggleEmployeeStatus: (id: string) => void;
  onRegisterAgent: (payload: { name: string; license: string; city: string }) => void;
  onUpdateAgentStatus: (id: string, status: AgentDirectoryEntry['status']) => void;
  onInspectRecord: (record: InspectorRecord) => void;
}

export function AdminDirectoryViews({
  moduleId,
  activeRole,
  searchQuery,
  dbConnected,
  localPolicies,
  apiCustomers,
  apiEmployees,
  apiAgents,
  apiRoles,
  localEmployees,
  localAgents,
  onRegisterEmployee,
  onToggleEmployeeStatus,
  onRegisterAgent,
  onUpdateAgentStatus,
  onInspectRecord,
}: AdminDirectoryViewsProps) {
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDept, setEmpDept] = useState('Operations');
  const [empRole, setEmpRole] = useState('CLAIMS_EXECUTIVE');

  const [agentName, setAgentName] = useState('');
  const [agentLicense, setAgentLicense] = useState('');
  const [agentCity, setAgentCity] = useState('Bengaluru');

  if (moduleId === 'customers') {
    const rows: Record<string, unknown>[] =
      apiCustomers.length > 0
        ? apiCustomers
        : localPolicies.map((p, idx) => ({
            id: `CUST-${100 + idx}`,
            fullName: p.nominee ? `${p.nominee} (Policyholder)` : `Policyholder ${idx + 1}`,
            user: { phone: p.holderMobile, email: 'customer@quickcover.local', isActive: true },
            city: 'Bengaluru',
            kycStatus: 'LOCAL_PREVIEW',
            policyId: p.id,
            premium: p.totalPremium,
          }));

    const filtered = rows.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Customer ID', id: 'id', accessorFn: (r) => readStr(r, 'id'), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Customer Name', id: 'name', accessorFn: (r) => readStr(r, 'fullName', readStr(r, 'name')), cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Masked Contact', id: 'phone', accessorFn: (r) => maskPhone(readNestedStr(r, ['user', 'phone'], readStr(r, 'phone'))) },
      { header: 'Email', id: 'email', accessorFn: (r) => maskEmail(readNestedStr(r, ['user', 'email'], readStr(r, 'email'))) },
      { header: 'KYC / Status', id: 'status', accessorFn: (r) => readStr(r, 'kycStatus', 'Active'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];

    return (
      <PermissionGate role={activeRole} permission="customers:manage">
        <div className="space-y-4">
          <div className="bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs">
            <span className="font-bold text-heading">
              {dbConnected ? 'Synced Customer Directory (Masked PII)' : 'Derived Policyholder Preview'}
            </span>
            <span className="qc-slashed-zero text-muted tabular-nums">{filtered.length} records shown</span>
          </div>
          <DataTable
            data={filtered}
            columns={columns}
            onRowClick={(row) =>
              onInspectRecord({
                title: readStr(row, 'fullName', 'Customer Record'),
                subtitle: readStr(row, 'id'),
                status: readStr(row, 'kycStatus', 'Active'),
                source: dbConnected ? 'PostgreSQL' : 'Local Preview',
                fields: [
                  { label: 'Phone (Masked)', value: maskPhone(readNestedStr(row, ['user', 'phone'], readStr(row, 'phone'))) },
                  { label: 'Email (Masked)', value: maskEmail(readNestedStr(row, ['user', 'email'], readStr(row, 'email'))) },
                  { label: 'City', value: readStr(row, 'city', 'India') },
                  { label: 'Created', value: formatShortDate(readStr(row, 'createdAt')) },
                ],
                raw: row,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'employees') {
    const merged: StaffDirectoryEntry[] =
      apiEmployees.length > 0
        ? apiEmployees.map((e) => ({
            id: readStr(e, 'id'),
            name: readStr(e, 'fullName', readStr(e, 'employeeCode', 'Staff Member')),
            email: readNestedStr(e, ['user', 'email'], 'staff@quickcover.internal'),
            department: readStr(e, 'department', 'Operations'),
            role: readStr(e, 'designation', 'EMPLOYEE'),
            status: (e.user as { isActive?: boolean } | undefined)?.isActive === false ? 'Suspended' : 'Active',
          }))
        : localEmployees;

    const filtered = merged.filter((e) => matchesSearch(e, searchQuery));

    const handleSubmit = (ev: FormEvent) => {
      ev.preventDefault();
      if (!empName.trim() || !empEmail.trim()) return;
      onRegisterEmployee({ name: empName.trim(), email: empEmail.trim(), department: empDept, role: empRole });
      setEmpName('');
      setEmpEmail('');
    };

    const columns: ColumnDef<StaffDirectoryEntry, unknown>[] = [
      { header: 'Staff ID', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 12)}</span> },
      { header: 'Full Name', accessorKey: 'name', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Corporate Email', accessorKey: 'email' },
      { header: 'Department', accessorKey: 'department' },
      { header: 'Assigned Role', accessorKey: 'role' },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: (i) => (
          <div className="flex items-center gap-2">
            <StatusBadge status={String(i.getValue())} />
            {apiEmployees.length === 0 && (
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onToggleEmployeeStatus(i.row.original.id);
                }}
                className="cursor-pointer rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-bold text-heading hover:border-primary hover:text-primary"
              >
                Toggle
              </button>
            )}
          </div>
        ),
      },
    ];

    return (
      <PermissionGate role={activeRole} permission="employees:manage">
        <div className="space-y-5">
          <form onSubmit={handleSubmit} className="bento-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-extrabold text-heading">Provision Internal Employee</h2>
              <span className="text-[11px] text-muted">Role boundaries remain enforced by `/api/v1/admin`</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder="Full name"
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-heading focus:border-primary focus:outline-none"
                required
              />
              <input
                type="email"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                placeholder="Corporate email"
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-heading focus:border-primary focus:outline-none"
                required
              />
              <select
                value={empDept}
                onChange={(e) => setEmpDept(e.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-heading"
              >
                <option value="Operations">Operations</option>
                <option value="Underwriting">Underwriting</option>
                <option value="Claims">Claims</option>
                <option value="Finance">Finance</option>
                <option value="Support">Support</option>
              </select>
              <select
                value={empRole}
                onChange={(e) => setEmpRole(e.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-heading"
              >
                <option value="OPERATIONS_MANAGER">Operations Manager</option>
                <option value="UNDERWRITER">Underwriter</option>
                <option value="CLAIMS_EXECUTIVE">Claims Executive</option>
                <option value="FINANCE_EXECUTIVE">Finance Executive</option>
                <option value="CUSTOMER_SUPPORT">Customer Support</option>
              </select>
              <button
                type="submit"
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-extrabold text-white transition-colors hover:bg-primary-hover"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Staff</span>
              </button>
            </div>
          </form>

          <DataTable
            data={filtered}
            columns={columns}
            onRowClick={(row) =>
              onInspectRecord({
                title: row.name,
                subtitle: row.id,
                status: row.status,
                source: apiEmployees.length > 0 ? 'PostgreSQL' : 'Local Preview',
                fields: [
                  { label: 'Corporate Email', value: row.email },
                  { label: 'Department', value: row.department },
                  { label: 'Designation / Role', value: row.role },
                ],
                raw: row as unknown as Record<string, unknown>,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'agents') {
    const merged: AgentDirectoryEntry[] =
      apiAgents.length > 0
        ? apiAgents.map((a) => ({
            id: readStr(a, 'id'),
            name: readStr(a, 'fullName', readStr(a, 'agentCode', 'POSP Partner')),
            license: readStr(a, 'licenseNumber', 'IRDAI-POSP'),
            city: readStr(a, 'city', 'India'),
            policiesSold: Number((a as { totalPolicies?: number }).totalPolicies ?? 0),
            status:
              readStr(a, 'verificationStatus') === 'VERIFIED'
                ? 'Verified'
                : readStr(a, 'verificationStatus') === 'SUSPENDED'
                  ? 'Suspended'
                  : 'Pending KYC',
          }))
        : localAgents;

    const filtered = merged.filter((a) => matchesSearch(a, searchQuery));

    const handleSubmit = (ev: FormEvent) => {
      ev.preventDefault();
      if (!agentName.trim() || !agentLicense.trim()) return;
      onRegisterAgent({ name: agentName.trim(), license: agentLicense.trim(), city: agentCity });
      setAgentName('');
      setAgentLicense('');
    };

    const columns: ColumnDef<AgentDirectoryEntry, unknown>[] = [
      { header: 'Agent Code', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 12)}</span> },
      { header: 'Partner Name', accessorKey: 'name', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'POSP License', accessorKey: 'license' },
      { header: 'City', accessorKey: 'city' },
      { header: 'Policies Attributed', accessorKey: 'policiesSold', cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      {
        header: 'Verification',
        accessorKey: 'status',
        cell: (i) => (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={String(i.getValue())} />
            {apiAgents.length === 0 && i.row.original.status !== 'Verified' && (
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onUpdateAgentStatus(i.row.original.id, 'Verified');
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary-hover"
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Verify
              </button>
            )}
          </div>
        ),
      },
    ];

    return (
      <PermissionGate role={activeRole} permission="agents:manage">
        <div className="space-y-5">
          <form onSubmit={handleSubmit} className="bento-card p-5 space-y-4">
            <h2 className="font-display text-sm font-extrabold text-heading">Onboard Authorized POSP Partner</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="Partner / Agency name"
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-heading focus:border-primary focus:outline-none"
                required
              />
              <input
                value={agentLicense}
                onChange={(e) => setAgentLicense(e.target.value)}
                placeholder="POSP License No."
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-heading focus:border-primary focus:outline-none"
                required
              />
              <input
                value={agentCity}
                onChange={(e) => setAgentCity(e.target.value)}
                placeholder="City"
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs text-heading focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-extrabold text-white transition-colors hover:bg-primary-hover"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Queue Verification</span>
              </button>
            </div>
          </form>

          <DataTable
            data={filtered}
            columns={columns}
            onRowClick={(row) =>
              onInspectRecord({
                title: row.name,
                subtitle: row.license,
                status: row.status,
                source: apiAgents.length > 0 ? 'PostgreSQL' : 'Local Preview',
                fields: [
                  { label: 'Agent ID', value: row.id },
                  { label: 'City', value: row.city },
                  { label: 'Attributed Policies', value: String(row.policiesSold) },
                ],
                raw: row as unknown as Record<string, unknown>,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'administrators') {
    const adminRolesList: { role: AdminRole; scope: string; mfaPolicy: string }[] = [
      { role: 'SUPER_ADMIN', scope: 'Global platform configuration & security controls', mfaPolicy: 'Mandatory + Hardware/App MFA' },
      { role: 'ORGANIZATION_ADMIN', scope: 'Organization staff, products, customers & operational approvals', mfaPolicy: 'Mandatory MFA' },
      { role: 'INSURANCE_MANAGER', scope: 'Product catalog, underwriting supervision & proposals', mfaPolicy: 'Recommended MFA' },
      { role: 'CLAIMS_MANAGER', scope: 'Claims officer assignment & stage escalation', mfaPolicy: 'Mandatory MFA' },
      { role: 'FINANCE_MANAGER', scope: 'Razorpay reconciliation, refunds & agent commissions', mfaPolicy: 'Mandatory MFA' },
      { role: 'SUPPORT_MANAGER', scope: 'Grievance SLA tracking & support ticket dispatch', mfaPolicy: 'Standard' },
      { role: 'AUDITOR', scope: 'Read-only access to ledger, policies, claims & audit logs', mfaPolicy: 'Mandatory MFA' },
    ];

    return (
      <PermissionGate role={activeRole} permission="roles:manage">
        <div className="space-y-4">
          <div className="bento-card p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary dark:bg-[#0c3825]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-sm font-extrabold text-heading">
                  Privileged Administrator Registry & Separation of Duties
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Privilege escalation is blocked by API policy: operators cannot self-assign higher roles, and sensitive mutations log immutable entries in `AuditLog`.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {adminRolesList.map((item) => (
              <div key={item.role} className="bento-card p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-heading">
                    {ADMIN_ROLE_LABELS[item.role]}
                  </span>
                  <StatusBadge status={activeRole === item.role ? 'Active' : 'Configured'} />
                </div>
                <p className="text-xs leading-relaxed text-body">{item.scope}</p>
                <div className="flex items-center justify-between border-t border-border/75 pt-2.5 text-[11px]">
                  <span className="font-semibold text-muted">{item.mfaPolicy}</span>
                  <span className="qc-slashed-zero font-bold text-primary">
                    {ROLE_PERMISSIONS[item.role].length} permissions
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PermissionGate>
    );
  }

  // 'roles' matrix
  const allPermissions: AdminPermission[] = [
    'dashboard:view', 'customers:manage', 'employees:manage', 'agents:manage', 'roles:manage',
    'products:manage', 'insurers:manage', 'operations:view', 'claims:approve',
    'finance:view', 'finance:approve', 'support:manage', 'cms:manage',
    'reports:export', 'audit:view', 'settings:manage', 'integrations:manage',
  ];
  const roles = Object.keys(ROLE_PERMISSIONS) as AdminRole[];

  return (
    <PermissionGate role={activeRole} permission="roles:manage">
      <div className="bento-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary/75 px-5 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-sm font-extrabold text-heading">
              Granular RBAC Permission Matrix ({apiRoles.length > 0 ? `${apiRoles.length} DB roles synced` : '7 UI-synced roles'})
            </h2>
          </div>
          <span className="text-xs text-muted">Least-privilege default enforced server-side</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-border bg-surface-secondary/60 text-muted">
              <tr>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Permission Key</th>
                {roles.map((role) => (
                  <th
                    key={role}
                    className={`px-3 py-3 text-center text-[10px] font-bold uppercase tracking-wider ${
                      role === activeRole ? 'bg-primary-soft/65 text-brand-deep dark:bg-[#0c3825] dark:text-primary' : ''
                    }`}
                  >
                    {role === 'SUPER_ADMIN'
                      ? 'Super Admin'
                      : role === 'ORGANIZATION_ADMIN'
                        ? 'Org Admin'
                        : role === 'AUDITOR'
                          ? 'Auditor'
                          : ADMIN_ROLE_LABELS[role].split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/75">
              {allPermissions.map((perm) => (
                <tr key={perm} className="hover:bg-primary-soft/30 dark:hover:bg-[#0c3825]/60">
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-heading">{perm}</td>
                  {roles.map((role) => {
                    const granted = ROLE_PERMISSIONS[role].includes(perm);
                    return (
                      <td key={`${perm}-${role}`} className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                            granted
                              ? 'bg-success/15 text-success-text'
                              : 'bg-surface-secondary text-muted/40'
                          }`}
                        >
                          {granted ? '✓' : '—'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PermissionGate>
  );
}
