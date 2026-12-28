import { ReactNode, useState } from 'react';
import {
  LayoutDashboard, BarChart3, Users, Briefcase, UserCheck, ShieldCheck, KeyRound,
  Package, Building2, Calculator, FileText, Scale, FileCheck2, RefreshCw,
  CreditCard, RotateCcw, ArrowLeftRight, BadgePercent, FileSpreadsheet,
  Ticket, Bell, MessageSquare, FolderOpen, Newspaper, History,
  Settings, Cpu, Plug, Lock, Activity, Menu, X, Sun, Moon, Search,
} from 'lucide-react';
import { ADMIN_ROLE_LABELS, AdminModuleId, AdminRole } from '../types/admin.types';

export const ADMIN_NAV_GROUPS: {
  group: string;
  items: { id: AdminModuleId; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    group: 'People',
    items: [
      { id: 'customers', label: 'Customers', icon: Users },
      { id: 'employees', label: 'Employees', icon: Briefcase },
      { id: 'agents', label: 'Agents (POSP)', icon: UserCheck },
      { id: 'administrators', label: 'Administrators', icon: ShieldCheck },
      { id: 'roles', label: 'Roles & Permissions', icon: KeyRound },
    ],
  },
  {
    group: 'Insurance Operations',
    items: [
      { id: 'products', label: 'Insurance Products', icon: Package },
      { id: 'insurers', label: 'Insurers', icon: Building2 },
      { id: 'quotes', label: 'Quotes', icon: Calculator },
      { id: 'proposals', label: 'Proposals', icon: FileText },
      { id: 'underwriting', label: 'Underwriting', icon: Scale },
      { id: 'policies', label: 'Policies', icon: ShieldCheck },
      { id: 'claims', label: 'Claims', icon: FileCheck2 },
      { id: 'renewals', label: 'Renewals', icon: RefreshCw },
    ],
  },
  {
    group: 'Finance',
    items: [
      { id: 'payments', label: 'Payments', icon: CreditCard },
      { id: 'refunds', label: 'Refunds', icon: RotateCcw },
      { id: 'reconciliation', label: 'Reconciliation', icon: ArrowLeftRight },
      { id: 'commissions', label: 'Commissions', icon: BadgePercent },
      { id: 'reports', label: 'Financial Reports', icon: FileSpreadsheet },
    ],
  },
  {
    group: 'Customer Experience',
    items: [
      { id: 'tickets', label: 'Support Tickets', icon: Ticket },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'feedback', label: 'Customer Feedback', icon: MessageSquare },
    ],
  },
  {
    group: 'Management',
    items: [
      { id: 'documents', label: 'Documents', icon: FolderOpen },
      { id: 'cms', label: 'Content (CMS)', icon: Newspaper },
      { id: 'audit', label: 'Audit Logs', icon: History },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'orgSettings', label: 'Organization Settings', icon: Settings },
      { id: 'systemSettings', label: 'System Settings', icon: Cpu },
      { id: 'integrations', label: 'Integrations', icon: Plug },
      { id: 'security', label: 'Security', icon: Lock },
      { id: 'activity', label: 'Activity Logs', icon: Activity },
    ],
  },
];

interface AdminLayoutProps {
  active: AdminModuleId;
  onSelect: (id: AdminModuleId) => void;
  role: AdminRole;
  onRoleChange: (r: AdminRole) => void;
  search: string;
  onSearchChange: (val: string) => void;
  children: ReactNode;
}

export function AdminLayout({
  active,
  onSelect,
  role,
  onRoleChange,
  search,
  onSearchChange,
  children,
}: AdminLayoutProps) {
  const [dark, setDark] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navList = (
    <div className="space-y-4">
      {ADMIN_NAV_GROUPS.map((g) => (
        <div key={g.group} className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted">{g.group}</p>
          {g.items.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelect(item.id);
                  setDrawerOpen(false);
                }}
                className={`flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-navy text-primary shadow-xs'
                    : dark
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-body hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className={dark ? 'min-h-[80vh] bg-slate-950 text-slate-100' : 'min-h-[80vh] bg-background text-body'}>
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
          <aside
            className={`hidden lg:block sticky top-28 max-h-[82vh] overflow-y-auto rounded-[20px] border p-3.5 ${
              dark ? 'border-slate-800 bg-slate-900' : 'border-border bg-surface shadow-xs'
            }`}
          >
            {navList}
          </aside>

          <div className="space-y-5 min-w-0">
            <header
              className={`flex flex-wrap items-center justify-between gap-3 rounded-[20px] border px-4 py-3 sm:px-5 ${
                dark ? 'border-slate-800 bg-slate-900' : 'border-border bg-surface shadow-xs'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Open admin navigation"
                  onClick={() => setDrawerOpen((v) => !v)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden cursor-pointer"
                >
                  {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div className="relative min-w-[200px] sm:w-72">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search customers, policies, claims..."
                    className={`h-10 w-full rounded-full border pl-9 pr-3 text-xs outline-none ${
                      dark ? 'border-slate-700 bg-slate-800 text-white' : 'border-border bg-background text-heading'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Preview RBAC role"
                  value={role}
                  onChange={(e) => onRoleChange(e.target.value as AdminRole)}
                  className={`h-10 rounded-full border px-3 text-xs font-bold ${
                    dark ? 'border-slate-700 bg-slate-800 text-white' : 'border-border bg-surface text-heading'
                  }`}
                >
                  {(Object.keys(ADMIN_ROLE_LABELS) as AdminRole[]).map((r) => (
                    <option key={r} value={r}>{ADMIN_ROLE_LABELS[r]}</option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                  onClick={() => setDark((v) => !v)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border hover:border-primary"
                >
                  {dark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>

            {drawerOpen && (
              <div className={`max-h-[60vh] overflow-y-auto rounded-[20px] border p-4 lg:hidden ${dark ? 'border-slate-800 bg-slate-900' : 'border-border bg-surface shadow-lg'}`}>
                {navList}
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
