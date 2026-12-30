import { ColumnDef } from '@tanstack/react-table';
import {
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { DataTable } from '../../components/DataTable';
import { StatusBadge } from '../../components/ui';
import { GENERAL_FAQS } from '../../data/homeContent';
import { PRODUCT_TABS } from '../../data/insuranceData';
import { AppState } from '../../lib/store';
import { AdminModuleId, AdminRole } from '../types/admin.types';
import {
  InspectorRecord,
  formatInr,
  formatShortDate,
  matchesSearch,
  readNestedStr,
  readStr,
} from './AdminDataHelpers';
import { PermissionGate } from './PermissionGate';

interface AdminFinanceGovernanceViewsProps {
  moduleId: Extract<
    AdminModuleId,
    | 'payments'
    | 'refunds'
    | 'reconciliation'
    | 'commissions'
    | 'tickets'
    | 'notifications'
    | 'feedback'
    | 'documents'
    | 'cms'
    | 'reports'
    | 'audit'
    | 'orgSettings'
    | 'systemSettings'
    | 'integrations'
    | 'security'
    | 'activity'
  >;
  activeRole: AdminRole;
  searchQuery: string;
  dbConnected: boolean;
  state: AppState;
  apiPayments: Record<string, unknown>[];
  apiRefunds: Record<string, unknown>[];
  apiCommissions: Record<string, unknown>[];
  apiTickets: Record<string, unknown>[];
  apiSettings: Record<string, unknown>[];
  integrations: { key: string; name: string; configured: boolean }[];
  auditEntries: Record<string, unknown>[];
  onResolveTicket?: (id: string) => void;
  onExportPoliciesCsv: () => void;
  onExportClaimsCsv: () => void;
  onExportPaymentsCsv: () => void;
  onExportAuditCsv: () => void;
  onInspectRecord: (record: InspectorRecord) => void;
}

export function AdminFinanceGovernanceViews({
  moduleId,
  activeRole,
  searchQuery,
  dbConnected,
  state,
  apiPayments,
  apiRefunds,
  apiCommissions,
  apiTickets,
  apiSettings,
  integrations,
  auditEntries,
  onResolveTicket,
  onExportPoliciesCsv,
  onExportClaimsCsv,
  onExportPaymentsCsv,
  onExportAuditCsv,
  onInspectRecord,
}: AdminFinanceGovernanceViewsProps) {
  if (moduleId === 'payments' || moduleId === 'reconciliation') {
    const filtered = apiPayments.filter((p) => matchesSearch(p, searchQuery));
    const totalCaptured = apiPayments
      .filter((p) => readStr(p, 'status') === 'CAPTURED')
      .reduce((acc, p) => acc + Number(p.amount ?? 0), 0);

    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Order Ref', id: 'ord', accessorFn: (r) => readStr(r, 'gatewayOrderId', readStr(r, 'id')), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 16)}</span> },
      { header: 'Gateway Payment ID', id: 'pid', accessorFn: (r) => readStr(r, 'gatewayPaymentId', 'Pending Capture') },
      { header: 'Method', id: 'meth', accessorFn: (r) => readStr(r, 'method', 'Razorpay') },
      { header: 'Amount', id: 'amt', accessorFn: (r) => formatInr(r.amount), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Status', id: 'st', accessorFn: (r) => readStr(r, 'status', 'CREATED'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
      { header: 'Timestamp', id: 'dt', accessorFn: (r) => formatShortDate(r.createdAt) },
    ];

    return (
      <PermissionGate role={activeRole} permission="finance:view">
        <div className="space-y-4">
          {moduleId === 'reconciliation' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="bento-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Captured Settlement</p>
                <p className="qc-slashed-zero mt-1 font-display text-xl font-extrabold tabular-nums text-heading">
                  {formatInr(totalCaptured)}
                </p>
              </div>
              <div className="bento-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Gateway Orders Audited</p>
                <p className="qc-slashed-zero mt-1 font-display text-xl font-extrabold tabular-nums text-heading">
                  {apiPayments.length}
                </p>
              </div>
              <div className="bento-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Webhook Verification</p>
                <p className="mt-1 font-display text-sm font-extrabold text-primary">
                  HMAC-SHA256 Raw Body Policy
                </p>
              </div>
            </div>
          )}

          <DataTable
            data={filtered}
            columns={columns}
            emptyMessage={
              dbConnected
                ? 'No Razorpay payment orders recorded yet.'
                : 'Connect PostgreSQL & Razorpay credentials to inspect live payment transactions.'
            }
            onRowClick={(row) =>
              onInspectRecord({
                title: `Payment ${readStr(row, 'gatewayOrderId', readStr(row, 'id'))}`,
                status: readStr(row, 'status'),
                source: 'PostgreSQL',
                fields: [
                  { label: 'Amount (INR)', value: formatInr(row.amount) },
                  { label: 'Gateway ID', value: readStr(row, 'gatewayPaymentId', 'Not captured yet') },
                  { label: 'Created', value: formatShortDate(row.createdAt) },
                ],
                raw: row,
              })
            }
          />
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'refunds') {
    const filtered = apiRefunds.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Refund ID', id: 'id', accessorFn: (r) => readStr(r, 'id'), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Linked Order', id: 'ord', accessorFn: (r) => readNestedStr(r, ['payment', 'gatewayOrderId'], readStr(r, 'paymentId')) },
      { header: 'Refund Amount', id: 'amt', accessorFn: (r) => formatInr(r.amount), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Reason', id: 'rsn', accessorFn: (r) => readStr(r, 'reason', 'Policy cancellation / adjustment') },
      { header: 'Status', id: 'st', accessorFn: (r) => readStr(r, 'status', 'PENDING'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];
    return (
      <PermissionGate role={activeRole} permission="finance:view">
        <DataTable
          data={filtered}
          columns={columns}
          emptyMessage="No refunds initiated or settled in PostgreSQL yet."
        />
      </PermissionGate>
    );
  }

  if (moduleId === 'commissions') {
    const filtered = apiCommissions.filter((c) => matchesSearch(c, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Ledger Ref', id: 'id', accessorFn: (r) => readStr(r, 'id'), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'POSP Agent', id: 'ag', accessorFn: (r) => readNestedStr(r, ['agent', 'fullName'], readStr(r, 'agentId')) },
      { header: 'Policy Ref', id: 'pol', accessorFn: (r) => readNestedStr(r, ['policy', 'policyNumber'], readStr(r, 'policyId')) },
      { header: 'Commission (INR)', id: 'amt', accessorFn: (r) => formatInr(r.amount), cell: (i) => <span className="qc-slashed-zero font-bold tabular-nums">{String(i.getValue())}</span> },
      { header: 'Payout State', id: 'st', accessorFn: (r) => readStr(r, 'status', 'ACCRUED'), cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];
    return (
      <PermissionGate role={activeRole} permission="finance:view">
        <DataTable
          data={filtered}
          columns={columns}
          emptyMessage="No agent brokerage commissions posted yet."
        />
      </PermissionGate>
    );
  }

  if (moduleId === 'tickets') {
    const rows =
      apiTickets.length > 0
        ? apiTickets.map((t) => ({
            id: readStr(t, 'ticketNumber', readStr(t, 'id')),
            subject: readStr(t, 'subject'),
            policyId: readStr(t, 'policyId', 'Account'),
            status: readStr(t, 'status', 'Open'),
            updatedAt: formatShortDate(t.updatedAt ?? t.createdAt),
            local: false,
          }))
        : state.tickets.map((t) => ({
            id: t.id,
            subject: t.subject,
            policyId: t.policyId,
            status: t.status,
            updatedAt: t.updatedAt,
            local: true,
          }));

    const filtered = rows.filter((r) => matchesSearch(r, searchQuery));
    const columns: ColumnDef<(typeof rows)[number], unknown>[] = [
      { header: 'Ticket ID', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Subject / Issue', accessorKey: 'subject', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Policy Ref', accessorKey: 'policyId' },
      { header: 'Updated', accessorKey: 'updatedAt' },
      {
        header: 'Status & Action',
        accessorKey: 'status',
        cell: (i) => {
          const row = i.row.original;
          return (
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={row.status} />
              {row.local && row.status !== 'Resolved' && onResolveTicket && (
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onResolveTicket(row.id);
                  }}
                  className="cursor-pointer rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary-hover"
                >
                  Resolve
                </button>
              )}
            </div>
          );
        },
      },
    ];

    return (
      <PermissionGate role={activeRole} permission="support:manage">
        <DataTable data={filtered} columns={columns} />
      </PermissionGate>
    );
  }

  if (moduleId === 'notifications') {
    const channels = [
      { name: 'MSG91 SMS & OTP Dispatch', status: integrations.find((i) => i.key === 'msg91')?.configured ? 'Active' : 'Pending', detail: 'Hashed 6-digit OTP verification & renewal deadline reminders' },
      { name: 'Resend Transactional Email', status: integrations.find((i) => i.key === 'resend')?.configured ? 'Active' : 'Pending', detail: 'Policy issuance receipts, claim acknowledgement & ticket alerts' },
      { name: 'Razorpay Payment Webhooks', status: integrations.find((i) => i.key === 'razorpay_webhook')?.configured ? 'Active' : 'Pending', detail: 'Raw-body HMAC verification for async order capture & refunds' },
    ];
    return (
      <PermissionGate role={activeRole} permission="support:manage">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {channels.map((ch) => (
            <div key={ch.name} className="bento-card p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                <StatusBadge status={ch.status} />
              </div>
              <h2 className="font-display text-sm font-extrabold text-heading">{ch.name}</h2>
              <p className="text-xs leading-relaxed text-muted">{ch.detail}</p>
            </div>
          ))}
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'feedback') {
    const resolvedTickets = state.tickets.filter((t) => t.status === 'Resolved').length;
    const settledClaims = state.claims.filter((c) => c.status === 'Settled').length;
    return (
      <PermissionGate role={activeRole} permission="support:manage">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="bento-card p-5">
            <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold text-muted">Resolved Grievances</p>
            <p className="qc-slashed-zero mt-1 font-display text-2xl font-extrabold tabular-nums text-heading">
              {resolvedTickets} / {state.tickets.length}
            </p>
          </div>
          <div className="bento-card p-5">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold text-muted">Settled Claims Feedback Eligible</p>
            <p className="qc-slashed-zero mt-1 font-display text-2xl font-extrabold tabular-nums text-heading">
              {settledClaims}
            </p>
          </div>
          <div className="bento-card p-5">
            <ShieldCheck className="h-4 w-4 text-brand-copper dark:text-primary" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold text-muted">Escalation Channel</p>
            <p className="mt-1 font-display text-sm font-extrabold text-heading">
              GRO Desk &amp; IRDAI Bima Bharosa Flow
            </p>
          </div>
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'documents') {
    const s3Ready = integrations.find((i) => i.key === 's3_storage')?.configured ?? false;
    const docRows = state.policies.map((p) => ({
      id: `DOC-${p.id}`,
      title: `${p.product} Policy Schedule`,
      policyId: p.id,
      mime: 'application/pdf',
      storage: s3Ready ? 'Private S3 (Signed URL)' : 'Local Schedule Preview',
      status: 'Verified',
    }));
    const columns: ColumnDef<(typeof docRows)[number], unknown>[] = [
      { header: 'Document ID', accessorKey: 'id', cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Document Title', accessorKey: 'title', cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Linked Policy', accessorKey: 'policyId' },
      { header: 'Storage Tier', accessorKey: 'storage' },
      { header: 'Status', accessorKey: 'status', cell: (i) => <StatusBadge status={String(i.getValue())} /> },
    ];
    return (
      <PermissionGate role={activeRole} permission="operations:view">
        <DataTable data={docRows.filter((d) => matchesSearch(d, searchQuery))} columns={columns} />
      </PermissionGate>
    );
  }

  if (moduleId === 'cms') {
    return (
      <PermissionGate role={activeRole} permission="cms:manage">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="bento-card p-5 space-y-2">
            <h2 className="font-display text-sm font-extrabold text-heading">Product Coverage Schemas</h2>
            <p className="qc-slashed-zero text-xs text-muted">
              {PRODUCT_TABS.length} insurance categories configured with inclusions, exclusions & rating disclaimers.
            </p>
          </div>
          <div className="bento-card p-5 space-y-2">
            <h2 className="font-display text-sm font-extrabold text-heading">Published Customer FAQs & Guides</h2>
            <p className="qc-slashed-zero text-xs text-muted">
              {GENERAL_FAQS.length} regulatory-checked FAQ entries published across public guides and checkout flows.
            </p>
          </div>
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'reports') {
    const exportsList = [
      { title: 'Policy Ledger Export (CSV)', desc: 'All active and expiring policies with sum insured, NCB and expiry dates.', action: onExportPoliciesCsv },
      { title: 'Claims Register Export (CSV)', desc: 'Submitted claims with stage progression, incident notes and policy references.', action: onExportClaimsCsv },
      { title: 'Payments Settlement Export (CSV)', desc: 'Razorpay order IDs, captured amounts and reconciliation status.', action: onExportPaymentsCsv },
      { title: 'Immutable Audit Trail (CSV)', desc: 'Timestamped RBAC mutations and administrator operations history.', action: onExportAuditCsv },
    ];
    return (
      <PermissionGate role={activeRole} permission="reports:export">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {exportsList.map((exp) => (
            <div key={exp.title} className="bento-card flex items-center justify-between gap-4 p-5">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-sm font-extrabold text-heading">{exp.title}</h2>
                </div>
                <p className="text-xs text-muted">{exp.desc}</p>
              </div>
              <button
                type="button"
                onClick={exp.action}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-extrabold text-white transition-colors hover:bg-primary-hover"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          ))}
        </div>
      </PermissionGate>
    );
  }

  if (moduleId === 'audit' || moduleId === 'activity') {
    const filtered = auditEntries.filter((a) => matchesSearch(a, searchQuery));
    const columns: ColumnDef<Record<string, unknown>, unknown>[] = [
      { header: 'Event ID', id: 'id', accessorFn: (r) => readStr(r, 'id'), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue()).slice(0, 14)}</span> },
      { header: 'Actor Role', id: 'actor', accessorFn: (r) => readStr(r, 'actorRole', 'SYSTEM') },
      { header: 'Action', id: 'act', accessorFn: (r) => readStr(r, 'action'), cell: (i) => <span className="font-bold text-heading">{String(i.getValue())}</span> },
      { header: 'Entity Type', id: 'ent', accessorFn: (r) => readStr(r, 'entityType', 'Workspace') },
      { header: 'Timestamp', id: 'dt', accessorFn: (r) => formatShortDate(r.createdAt) },
    ];
    return (
      <PermissionGate role={activeRole} permission="audit:view">
        <DataTable
          data={filtered}
          columns={columns}
          onRowClick={(row) =>
            onInspectRecord({
              title: readStr(row, 'action', 'Audit Entry'),
              subtitle: readStr(row, 'id'),
              status: 'Logged',
              source: dbConnected ? 'PostgreSQL' : 'Local Preview',
              fields: [
                { label: 'Actor Role', value: readStr(row, 'actorRole') },
                { label: 'Entity Type', value: readStr(row, 'entityType') },
                { label: 'Created At', value: readStr(row, 'createdAt') },
              ],
              raw: row,
            })
          }
        />
      </PermissionGate>
    );
  }

  if (moduleId === 'integrations') {
    return (
      <PermissionGate role={activeRole} permission="integrations:manage">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((intg) => (
            <div key={intg.key} className="bento-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Database className="h-4 w-4 text-primary" aria-hidden="true" />
                <StatusBadge status={intg.configured ? 'Active' : 'Pending'} />
              </div>
              <div>
                <h2 className="font-display text-sm font-extrabold text-heading">{intg.name}</h2>
                <p className="mt-1 font-mono text-[11px] text-muted">{intg.key}</p>
              </div>
              <p className="text-xs text-muted">
                {intg.configured
                  ? 'Environment secret configured server-side.'
                  : 'Supply credential in backend/.env to enable live integration.'}
              </p>
            </div>
          ))}
        </div>
      </PermissionGate>
    );
  }

  // 'orgSettings' | 'systemSettings' | 'security'
  const settingCards = [
    { key: 'SESSION_TOKEN_STORAGE', val: 'Memory-only (never in localStorage)', cat: 'Security' },
    { key: 'OTP_RATE_LIMIT', val: 'Max 5 attempts per 15-min lockout window', cat: 'Auth' },
    { key: 'PASSWORD_HASHING', val: 'Argon2id + per-user salt', cat: 'Auth' },
    { key: 'WEBHOOK_VERIFICATION', val: 'Raw-body HMAC-SHA256 signature verification', cat: 'Payments' },
    { key: 'REGULATORY_JURISDICTION', val: 'India — Intermediary disclosures preserved', cat: 'Compliance' },
  ];

  return (
    <PermissionGate role={activeRole} permission="settings:manage">
      <div className="space-y-5">
        <div className="bento-card p-5 flex items-start gap-3">
          {moduleId === 'security' ? (
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <Sliders className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          )}
          <div>
            <h2 className="font-display text-sm font-extrabold text-heading">
              {moduleId === 'security'
                ? 'Security Controls & Access Boundaries'
                : moduleId === 'orgSettings'
                  ? 'Organization Identity & Compliance Profile'
                  : 'System Runtime Parameters'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Secret API keys remain exclusively in backend environment configuration and are never echoed to browser clients.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {settingCards.map((item) => (
            <div key={item.key} className="bento-card p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-primary">{item.key}</span>
                <StatusBadge status="Active" />
              </div>
              <p className="text-xs font-bold text-heading">{item.val}</p>
              <p className="text-[11px] text-muted">Category: {item.cat}</p>
            </div>
          ))}
        </div>

        {apiSettings.length > 0 && (
          <DataTable
            data={apiSettings}
            columns={[
              { header: 'Key', id: 'key', accessorFn: (r) => readStr(r, 'key'), cell: (i) => <span className="font-mono font-bold text-heading">{String(i.getValue())}</span> },
              { header: 'Value', id: 'value', accessorFn: (r) => JSON.stringify(r.value ?? '') },
              { header: 'Updated', id: 'dt', accessorFn: (r) => formatShortDate(r.updatedAt) },
            ]}
          />
        )}
      </div>
    </PermissionGate>
  );
}
