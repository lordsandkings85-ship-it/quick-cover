import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  Package,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminCharts } from '../../components/AdminCharts';
import { NumberOdometer } from '../../components/motion/MotionPrimitives';
import { StatusBadge } from '../../components/ui';
import { AppState } from '../../lib/store';
import { AdminModuleId, AdminRole } from '../types/admin.types';
import { PermissionGate } from './PermissionGate';
import { formatInr, readStr } from './AdminDataHelpers';

export interface AdminOverviewStats {
  totalCustomers: number;
  activeCustomers: number;
  totalPolicies: number;
  activePolicies: number;
  expiredPolicies: number;
  pendingRenewals: number;
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  successfulPayments: number;
  pendingPayments: number;
  pendingProposals: number;
  activeProducts: number;
  registeredAgents: number;
  premiumCollection: number;
}

interface AdminOverviewViewProps {
  state: AppState;
  stats: AdminOverviewStats;
  dbConnected: boolean;
  dark: boolean;
  activeRole: AdminRole;
  auditEntries: Record<string, unknown>[];
  onSelectModule: (id: AdminModuleId) => void;
  onAdvanceClaim: (id: string) => void;
  onRenewPolicy: (id: string) => void;
}

export function AdminOverviewView({
  state,
  stats,
  dbConnected,
  dark,
  activeRole,
  auditEntries,
  onSelectModule,
  onAdvanceClaim,
  onRenewPolicy,
}: AdminOverviewViewProps) {
  const kpiCards = [
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      hint: `${stats.activeCustomers} verified active`,
      icon: Users,
      target: 'customers' as AdminModuleId,
      accent: 'text-primary',
    },
    {
      label: 'Active Policies',
      value: stats.activePolicies,
      hint: `${stats.totalPolicies} total in ledger`,
      icon: ShieldCheck,
      target: 'policies' as AdminModuleId,
      accent: 'text-success',
    },
    {
      label: 'Pending Claims',
      value: stats.pendingClaims,
      hint: `${stats.approvedClaims} approved · ${stats.totalClaims} total`,
      icon: FileCheck2,
      target: 'claims' as AdminModuleId,
      accent: 'text-warning',
    },
    {
      label: 'Pending Renewals',
      value: stats.pendingRenewals,
      hint: `${stats.expiredPolicies} lapsed / expired`,
      icon: RefreshCw,
      target: 'renewals' as AdminModuleId,
      accent: 'text-brand-copper dark:text-[#f29a63]',
    },
    {
      label: 'Captured Revenue',
      value: stats.premiumCollection,
      prefix: '₹',
      hint: `${stats.successfulPayments} captured · ${stats.pendingPayments} awaiting`,
      icon: CreditCard,
      target: 'payments' as AdminModuleId,
      accent: 'text-primary',
    },
    {
      label: 'Registered Agents',
      value: stats.registeredAgents,
      hint: `${stats.activeProducts} active products`,
      icon: UserCheck,
      target: 'agents' as AdminModuleId,
      accent: 'text-info',
    },
  ];

  const queueStrip = [
    { label: 'Proposals Pending Review', value: stats.pendingProposals, icon: ClipboardCheck, target: 'proposals' as AdminModuleId },
    { label: 'Configured Products', value: stats.activeProducts, icon: Package, target: 'products' as AdminModuleId },
    { label: 'Open Support Tickets', value: state.tickets.filter((t) => t.status !== 'Resolved').length, icon: Building2, target: 'tickets' as AdminModuleId },
    { label: 'Audit Trail Events', value: auditEntries.length, icon: TrendingUp, target: 'audit' as AdminModuleId },
  ];

  const openClaims = state.claims.filter((c) => c.status !== 'Settled').slice(0, 4);
  const duePolicies = state.policies.filter((p) => p.status === 'Expiring Soon').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Executive KPI Command Strip */}
      <section aria-label="Operational KPI metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectModule(card.target)}
              className="bento-card bento-card-interactive group cursor-pointer p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                  {card.label}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-surface-secondary text-heading transition-colors group-hover:bg-primary-soft group-hover:text-primary">
                  <Icon className={`h-4 w-4 ${card.accent}`} aria-hidden="true" />
                </span>
              </div>
              <p className="qc-slashed-zero mt-2 font-display text-2xl font-extrabold tabular-nums text-heading">
                <NumberOdometer value={card.value} prefix={card.prefix || ''} />
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted">
                <span className="truncate">{card.hint}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-primary" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Secondary Pipeline Strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {queueStrip.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectModule(item.target)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-primary/50 hover:bg-primary-soft/35 dark:hover:bg-[#0c3825]"
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-muted">{item.label}</p>
                <p className="qc-slashed-zero font-display text-lg font-extrabold tabular-nums text-heading">
                  {item.value}
                </p>
              </div>
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            </button>
          );
        })}
      </section>

      {/* Live Charts */}
      <AdminCharts policies={state.policies} claims={state.claims} dark={dark} />

      {/* Operational Action Queues */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Claims Triage Queue */}
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-deep dark:text-primary">
                Claims Desk
              </p>
              <h2 className="font-display text-sm font-extrabold text-heading">Active Claims Queue</h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectModule('claims')}
              className="cursor-pointer text-xs font-bold text-primary hover:underline"
            >
              Open queue
            </button>
          </div>

          <PermissionGate role={activeRole} permission="claims:approve">
            <div className="space-y-2.5">
              {openClaims.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
                  All active claims in the local ledger are settled.
                </p>
              ) : (
                openClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="qc-slashed-zero font-bold text-heading">
                        {claim.id} · {claim.policyType}
                      </p>
                      <p className="truncate text-[11px] text-muted">{claim.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={claim.status} />
                      <button
                        type="button"
                        onClick={() => onAdvanceClaim(claim.id)}
                        className="cursor-pointer rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-extrabold text-white transition-colors hover:bg-primary-hover"
                      >
                        Advance
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PermissionGate>
        </div>

        {/* Expiring Renewals Queue */}
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-deep dark:text-primary">
                Continuity Watch
              </p>
              <h2 className="font-display text-sm font-extrabold text-heading">Renewals Due Soon</h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectModule('renewals')}
              className="cursor-pointer text-xs font-bold text-primary hover:underline"
            >
              All renewals
            </button>
          </div>

          <div className="space-y-2.5">
            {duePolicies.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted">
                No policies flagged Expiring Soon in current workspace state.
              </p>
            ) : (
              duePolicies.map((policy) => (
                <div
                  key={policy.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="qc-slashed-zero font-bold text-heading">
                      {policy.id} · {policy.product}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {policy.insuredObject} · Valid till {policy.validTill} · {formatInr(policy.totalPremium)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRenewPolicy(policy.id)}
                    className="shrink-0 cursor-pointer rounded-lg border border-primary/40 bg-primary-soft px-2.5 py-1.5 text-[11px] font-bold text-brand-deep transition-colors hover:bg-primary hover:text-white dark:bg-[#0c3825] dark:text-primary"
                  >
                    Renew
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Audit Trail */}
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-deep dark:text-primary">
                Governance Trail
              </p>
              <h2 className="font-display text-sm font-extrabold text-heading">Recent Admin Events</h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectModule('audit')}
              className="cursor-pointer text-xs font-bold text-primary hover:underline"
            >
              View audit log
            </button>
          </div>

          <div className="space-y-2">
            {auditEntries.slice(0, 4).map((entry, idx) => (
              <div
                key={readStr(entry, 'id', `audit-${idx}`)}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-heading">{readStr(entry, 'action')}</p>
                  <p className="truncate text-[11px] text-muted">
                    {readStr(entry, 'actorRole')} · {readStr(entry, 'entityType')}
                  </p>
                </div>
                <span className="qc-slashed-zero shrink-0 font-mono text-[10px] text-muted">
                  {readStr(entry, 'createdAt').slice(0, 10)}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-muted">
            {dbConnected
              ? 'Metrics sourced live from `/api/v1/admin/dashboard`.'
              : 'PostgreSQL offline — displaying local workspace state paired with preflight ledger.'}
          </p>
        </div>
      </section>
    </div>
  );
}
