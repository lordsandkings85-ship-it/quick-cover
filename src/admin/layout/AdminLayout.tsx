import { ReactNode, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ClipboardCheck,
  CreditCard,
  Database,
  Download,
  FileBarChart,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Headset,
  KeyRound,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  Moon,
  Package,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  Sun,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_ROLE_LABELS, AdminModuleId, AdminRole } from '../types/admin.types';
import { DarkModeWipe, TextDecode } from '../../components/motion/MotionPrimitives';
import StatusMark from '../../components/react-bits/StatusMark';
import { Drawer } from '../../components/ui';

export interface AdminNavItem {
  id: AdminModuleId;
  label: string;
  group: string;
  icon: typeof LayoutDashboard;
  description?: string;
}

export const ADMIN_NAV_GROUPS: { group: string; items: AdminNavItem[] }[] = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', group: 'Overview', icon: LayoutDashboard, description: 'Live operational KPIs, portfolio mix & action queues' },
      { id: 'analytics', label: 'Analytics', group: 'Overview', icon: BarChart3, description: 'Category distribution, loss indicators & conversion funnel' },
    ],
  },
  {
    group: 'People',
    items: [
      { id: 'customers', label: 'Customers', group: 'People', icon: Users, description: 'Policyholders, verified contacts & account activity' },
      { id: 'employees', label: 'Employees', group: 'People', icon: Briefcase, description: 'Operations staff directory & department assignments' },
      { id: 'agents', label: 'Agents', group: 'People', icon: UserCheck, description: 'POSP partners, license codes & verification states' },
      { id: 'administrators', label: 'Administrators', group: 'People', icon: UserCog, description: 'Privileged platform operators & MFA readiness' },
      { id: 'roles', label: 'Roles & Permissions', group: 'People', icon: KeyRound, description: 'Granular RBAC permission matrix across 7 internal roles' },
    ],
  },
  {
    group: 'Insurance Operations',
    items: [
      { id: 'products', label: 'Insurance Products', group: 'Insurance Operations', icon: Package, description: 'Configured coverage lines, base premiums & wordings' },
      { id: 'insurers', label: 'Insurers', group: 'Insurance Operations', icon: Building2, description: 'Authorized underwriting carriers & product mappings' },
      { id: 'quotes', label: 'Quotes', group: 'Insurance Operations', icon: FileText, description: 'Captured quote requests & rating audit trail' },
      { id: 'proposals', label: 'Proposals', group: 'Insurance Operations', icon: ClipboardCheck, description: 'Submitted customer proposals awaiting issuance' },
      { id: 'underwriting', label: 'Underwriting', group: 'Insurance Operations', icon: Scale, description: 'Risk review referrals & medical/inspection checks' },
      { id: 'policies', label: 'Policies', group: 'Insurance Operations', icon: ShieldCheck, description: 'Issued policy register, limits & status controls' },
      { id: 'claims', label: 'Claims', group: 'Insurance Operations', icon: FileCheck2, description: 'First-notice claims triage & approval progression' },
      { id: 'renewals', label: 'Renewals', group: 'Insurance Operations', icon: RefreshCw, description: 'Expiring contracts, NCB continuity & grace windows' },
    ],
  },
  {
    group: 'Finance',
    items: [
      { id: 'payments', label: 'Payments', group: 'Finance', icon: CreditCard, description: 'Razorpay order telemetry & captured receipts' },
      { id: 'refunds', label: 'Refunds', group: 'Finance', icon: RotateCcw, description: 'Cancellation & duplicate-charge refund workflows' },
      { id: 'reconciliation', label: 'Reconciliation', group: 'Finance', icon: FileSpreadsheet, description: 'Gateway vs internal ledger settlement checks' },
      { id: 'commissions', label: 'Commissions', group: 'Finance', icon: Award, description: 'POSP brokerage accruals & payout states' },
    ],
  },
  {
    group: 'Customer Experience',
    items: [
      { id: 'tickets', label: 'Support Tickets', group: 'Customer Experience', icon: Headset, description: 'Customer escalations, SLA tracking & resolution' },
      { id: 'notifications', label: 'Notifications', group: 'Customer Experience', icon: Bell, description: 'Transactional email, SMS OTP & webhook dispatches' },
      { id: 'feedback', label: 'Customer Feedback', group: 'Customer Experience', icon: MessageSquare, description: 'Post-claim CSAT, grievance redressal & NPS trends' },
    ],
  },
  {
    group: 'Management',
    items: [
      { id: 'documents', label: 'Documents', group: 'Management', icon: FolderOpen, description: 'Policy schedules, KYC proofs & S3 object references' },
      { id: 'cms', label: 'Content (CMS)', group: 'Management', icon: FileText, description: 'Disclosures, FAQ entries & product regulatory wording' },
      { id: 'reports', label: 'Reports & Export', group: 'Management', icon: FileBarChart, description: 'Download audited CSV & compliance registers' },
      { id: 'audit', label: 'Audit Logs', group: 'Management', icon: Lock, description: 'Immutable trail of staff & system mutations' },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'orgSettings', label: 'Organization Settings', group: 'System', icon: Sliders, description: 'Entity identity, tax GSTIN & intermediary disclosures' },
      { id: 'systemSettings', label: 'System Settings', group: 'System', icon: Settings, description: 'Runtime parameters, session TTL & lockout rules' },
      { id: 'integrations', label: 'Integrations', group: 'System', icon: Database, description: 'Razorpay, MSG91, Resend, S3 & Postgres configuration' },
      { id: 'security', label: 'Security', group: 'System', icon: ShieldCheck, description: 'Token hygiene, lockout enforcement & CSP readiness' },
      { id: 'activity', label: 'Activity Logs', group: 'System', icon: Activity, description: 'Recent workspace events across backend & local preview' },
    ],
  },
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

export function getAdminNavItem(id: AdminModuleId): AdminNavItem {
  return ADMIN_NAV_ITEMS.find((item) => item.id === id) ?? ADMIN_NAV_ITEMS[0];
}

interface AdminLayoutProps {
  activeModule: AdminModuleId;
  onSelectModule: (id: AdminModuleId) => void;
  activeRole: AdminRole;
  onChangeRole: (role: AdminRole) => void;
  dark: boolean;
  onToggleDark: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onRefresh?: () => void;
  onExportCsv?: () => void;
  loading?: boolean;
  dbConnected?: boolean;
  moduleCounts?: Partial<Record<AdminModuleId, number>>;
  children: ReactNode;
}

export function AdminLayout({
  activeModule,
  onSelectModule,
  activeRole,
  onChangeRole,
  dark,
  onToggleDark,
  searchQuery = '',
  onSearchChange,
  onRefresh,
  onExportCsv,
  loading = false,
  dbConnected = false,
  moduleCounts,
  children,
}: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentNav = getAdminNavItem(activeModule);

  const renderNavList = (closeDrawer?: () => void) => (
    <nav className="space-y-5" aria-label="Admin portal modules">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.group}>
          <div className="mb-1.5 flex items-center justify-between px-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
              {group.group}
            </p>
            <span className="qc-slashed-zero text-[10px] font-bold tabular-nums text-muted/80">
              {group.items.length}
            </span>
          </div>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              const count = moduleCounts?.[item.id];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      onSelectModule(item.id);
                      closeDrawer?.();
                    }}
                    className={`flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'bg-primary text-white'
                        : dark
                          ? 'text-body hover:bg-[#0c3825] hover:text-heading'
                          : 'text-body hover:bg-primary-soft/65 hover:text-heading'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-brand-copper dark:text-primary'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof count === 'number' && (
                      <span
                        className={`qc-slashed-zero rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-surface-secondary text-muted dark:bg-[#041910]/80'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <DarkModeWipe
      dark={dark}
      className="min-h-[calc(100svh-4rem)] bg-background text-body"
    >
      <div className="w-full px-4 py-5 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start">
          {/* Desktop Left Rail */}
          <aside
            className={`no-scrollbar hidden lg:block sticky top-20 max-h-[82vh] overflow-y-auto rounded-2xl border p-4 ${
              dark
                ? 'border-[#17523a] bg-[#072b1c]'
                : 'border-border bg-surface shadow-[var(--shadow-card)]'
            }`}
          >
            <div className="mb-4 flex items-center justify-between border-b border-border/80 pb-3.5">
              <div>
                <p className="font-mono text-[11px] font-medium text-brand-deep dark:text-[#f29a63]">
                  <TextDecode text="Control Center" triggerOnView={false} />
                </p>
                <p className="font-display text-sm font-semibold text-heading">32 Operational Modules</p>
              </div>
              <span
                title={dbConnected ? 'PostgreSQL connected' : 'Local preview dataset active'}
                className="inline-flex items-center"
              >
                <StatusMark
                  status={dbConnected ? 'done' : 'running'}
                  size={18}
                  doneColor="#059669"
                  color="#da6119"
                  strokeWidth={2}
                />
              </span>
            </div>
            {renderNavList()}
          </aside>

          {/* Main Operational Workspace */}
          <div className="min-w-0 space-y-5">
            {/* Compact App Shell Header & Filter Bar */}
            <section
              aria-label="Admin workspace toolbar"
              className="bento-card p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="Open admin navigation drawer"
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface-secondary px-2.5 text-[11px] font-bold normal-case tracking-normal text-heading lg:hidden"
                      >
                        <Menu className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>Modules</span>
                      </button>
                      <span className="text-brand-deep dark:text-primary">
                        <TextDecode text="QuickCover Admin" triggerOnView={false} />
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>{currentNav.group}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold normal-case tracking-normal ${
                          dbConnected
                            ? 'border-success/30 bg-success/10 text-success-text'
                            : 'border-warning/35 bg-primary-soft text-brand-deep dark:bg-[#0c3825] dark:text-[#f29a63]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${dbConnected ? 'bg-success' : 'bg-primary'}`}
                          aria-hidden="true"
                        />
                        {dbConnected ? 'PostgreSQL Live Sync' : 'Local Workspace Preview'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h1 className="font-display text-xl font-extrabold tracking-tight text-heading sm:text-2xl">
                        Admin management console
                      </h1>
                      <span className="text-xs font-bold text-primary">
                        · <TextDecode key={activeModule} text={currentNav.label} triggerOnView={false} />
                      </span>
                    </div>
                    {currentNav.description && (
                      <p className="mt-0.5 text-xs text-muted">{currentNav.description}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {onRefresh && (
                      <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label="Refresh admin telemetry"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-border bg-background px-3 text-xs font-bold text-heading transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-primary' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{loading ? 'Syncing' : 'Sync'}</span>
                      </button>
                    )}

                    {onExportCsv && (
                      <button
                        type="button"
                        onClick={onExportCsv}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-border bg-background px-3 text-xs font-bold text-heading transition-colors hover:border-primary hover:text-primary"
                      >
                        <Download className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>Export CSV</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onToggleDark}
                      aria-label={dark ? 'Switch to Light workspace theme' : 'Switch to Dark Evergreen theme'}
                      className="group inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-navy px-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-copper dark:border dark:border-[#17523a] dark:bg-[#0c3825] dark:hover:bg-[#114730] dark:hover:border-primary/60"
                    >
                      {dark ? (
                        <Sun className="h-3.5 w-3.5 text-primary transition-colors group-hover:text-white" aria-hidden="true" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-primary transition-colors group-hover:text-white" aria-hidden="true" />
                      )}
                      <span>{dark ? 'Light' : 'Evergreen'}</span>
                    </button>
                  </div>
                </div>

                {/* Filter & Role Controls Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/75 pt-3">
                  {onSearchChange && (
                    <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder={`Filter ${currentNav.label.toLowerCase()} records...`}
                        aria-label="Filter admin module records"
                        className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-8 text-xs font-medium text-heading placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => onSearchChange('')}
                          aria-label="Clear search query"
                          className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted hover:text-heading"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-muted whitespace-nowrap" htmlFor="admin-role-view-select">
                      RBAC View:
                    </label>
                    <select
                      id="admin-role-view-select"
                      value={activeRole}
                      onChange={(e) => onChangeRole(e.target.value as AdminRole)}
                      aria-label="Preview RBAC role permissions"
                      className="h-9 cursor-pointer rounded-xl border border-border bg-background px-3 text-xs font-bold text-heading focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                    >
                      {(Object.keys(ADMIN_ROLE_LABELS) as AdminRole[]).map((role) => (
                        <option key={role} value={role}>
                          {ADMIN_ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Active Module Workspace */}
            <div className="min-w-0 space-y-6">{children}</div>
          </div>
        </div>
      </div>

      {/* Accessible Mobile Module Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Admin Console Navigation"
        side="left"
      >
        <div className="pb-4">
          <p className="mb-4 text-xs text-muted">
            Select an operational module. Access boundaries match your active role view ({ADMIN_ROLE_LABELS[activeRole]}).
          </p>
          {renderNavList(() => setMobileMenuOpen(false))}
        </div>
      </Drawer>
    </DarkModeWipe>
  );
}
