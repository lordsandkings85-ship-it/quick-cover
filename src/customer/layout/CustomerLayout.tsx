import { ReactNode, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  ClipboardList,
  RefreshCw,
  Wallet,
  Files,
  Headset,
  Bell,
  User,
  Lock,
  Menu,
  X,
  LogOut,
  Search,
  Sun,
  Moon,
} from 'lucide-react';
import { CustomerSection } from '../types';
import { useUiStore } from '../../lib/uiStore';
import { TextDecode } from '../../components/motion/MotionPrimitives';
import { QuickCoverLogo } from '../../components/QuickCoverLogo';

export const CUSTOMER_NAV: { id: CustomerSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'policies', label: 'My Policies', icon: ShieldCheck },
  { id: 'claims', label: 'My Claims', icon: ClipboardList },
  { id: 'renewals', label: 'Renewals', icon: RefreshCw },
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'documents', label: 'Documents', icon: Files },
  { id: 'support', label: 'Support', icon: Headset },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
];

interface CustomerLayoutProps {
  active: CustomerSection;
  onSelect: (section: CustomerSection) => void;
  userName: string;
  userPhone: string;
  unreadCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function CustomerLayout({
  active,
  onSelect,
  userName,
  userPhone,
  unreadCount,
  search,
  onSearchChange,
  onSignOut,
  children,
}: CustomerLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useUiStore();
  const dark = theme === 'dark';

  const navContent = (
    <nav aria-label="Customer portal navigation" className="flex flex-col gap-1">
      {CUSTOMER_NAV.map((item) => {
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
            className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-navy text-[#f29a63]'
                : dark
                  ? 'text-[#c6d6cd] hover:bg-[#0c3825] hover:text-white'
                  : 'text-body hover:bg-surface-secondary hover:text-heading'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </span>
            {item.id === 'notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold text-white">
                {unreadCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className={dark ? 'bg-[#041910] text-[#e4ede8] min-h-[75vh]' : 'bg-background text-body min-h-[75vh]'}>
      <div className="w-full px-4 py-6 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
          {/* Desktop 260px Sidebar */}
          <aside
            className={`hidden lg:flex flex-col gap-5 rounded-[20px] border p-4 sticky top-28 ${
              dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-xs'
            }`}
          >
            <div className="flex items-center gap-2.5 px-1 pb-2 border-b border-border/60">
              <QuickCoverLogo size="sm" />
              <div className="leading-tight">
                <p className={`font-display text-sm font-extrabold ${dark ? 'text-white' : 'text-heading'}`}>Customer Portal</p>
                <p className="text-[10px] text-muted">+91 {userPhone}</p>
              </div>
            </div>
            {navContent}
            <button
              type="button"
              onClick={onSignOut}
              className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-3 text-xs font-bold hover:border-rose-400 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </aside>

          {/* Main Column */}
          <div className="space-y-6 min-w-0">
            {/* 72px Portal Header */}
            <header
              className={`flex min-h-[72px] flex-wrap items-center justify-between gap-3 rounded-[20px] border px-4 py-3 sm:px-6 ${
                dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-xs'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  aria-label="Open customer menu"
                  onClick={() => setDrawerOpen((v) => !v)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border lg:hidden cursor-pointer"
                >
                  {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    <TextDecode
                      key={active}
                      text={`Customer Portal / ${CUSTOMER_NAV.find((n) => n.id === active)?.label ?? 'Overview'}`}
                      triggerOnView={false}
                    />
                  </p>
                  <p className={`font-display text-base font-extrabold truncate ${dark ? 'text-white' : 'text-heading'}`}>
                    Hello, {userName}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 items-center justify-end gap-2 sm:max-w-md">
                <div className="relative hidden sm:block flex-1">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search policies, claims..."
                    className={`h-10 w-full rounded-full border pl-9 pr-3 text-xs outline-none ${
                      dark ? 'border-[#1c6246] bg-[#041910] text-white' : 'border-border bg-background text-heading'
                    }`}
                  />
                </div>
                <button
                  type="button"
                  aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                  onClick={toggleTheme}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border hover:border-primary"
                >
                  {dark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  aria-label="Open notifications"
                  onClick={() => onSelect('notifications')}
                  className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border hover:border-primary"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-extrabold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>
            </header>

            {drawerOpen && (
              <div className={`rounded-[20px] border p-4 lg:hidden ${dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-lg'}`}>
                {navContent}
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
