import { ReactNode, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useUiStore } from '../../lib/uiStore';
import { DarkModeWipe, TextDecode } from '../../components/motion/MotionPrimitives';

export interface WorkforceNavItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface WorkforceLayoutProps<T extends string> {
  brandLabel: string;
  badgeLabel: string;
  navItems: WorkforceNavItem<T>[];
  active: T;
  onSelect: (id: T) => void;
  search: string;
  onSearchChange: (val: string) => void;
  headerRight?: ReactNode;
  children: ReactNode;
}

export function WorkforceLayout<T extends string>({
  brandLabel,
  badgeLabel,
  navItems,
  active,
  onSelect,
  search,
  onSearchChange,
  headerRight,
  children,
}: WorkforceLayoutProps<T>) {
  const { theme, toggleTheme } = useUiStore();
  const dark = theme === 'dark';
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navList = (
    <nav aria-label={`${brandLabel} navigation`} className="space-y-1">
      {navItems.map((item) => {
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
            className={`flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-navy text-[#f29a63]'
                : dark
                  ? 'text-[#c6d6cd] hover:bg-[#0c3825] hover:text-white'
                  : 'text-body hover:bg-surface-secondary hover:text-heading'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <DarkModeWipe dark={dark} className={dark ? 'min-h-[80svh] bg-[#041910] text-[#e4ede8]' : 'min-h-[80svh] bg-background text-body'}>
      <div className="w-full px-4 py-6 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[248px_1fr] lg:items-start">
          <aside
            className={`hidden lg:block sticky top-28 max-h-[82vh] overflow-y-auto rounded-[20px] border p-3.5 space-y-3 ${
              dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-xs'
            }`}
          >
            <div className="border-b border-border/60 px-2 pb-2.5">
              <p className={`font-display text-sm font-extrabold ${dark ? 'text-white' : 'text-heading'}`}>{brandLabel}</p>
              <span className="mt-1 inline-block rounded-full bg-primary-soft border border-primary/60 px-2 py-0.5 text-[10px] font-bold text-heading">
                <TextDecode text={badgeLabel} triggerOnView={false} />
              </span>
            </div>
            {navList}
          </aside>

          <div className="space-y-5 min-w-0">
            <header
              className={`flex flex-wrap items-center justify-between gap-3 rounded-[20px] border px-4 py-3 sm:px-5 ${
                dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-xs'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => setDrawerOpen((v) => !v)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden cursor-pointer"
                >
                  {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div className="relative min-w-[180px] sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search records..."
                    className={`h-10 w-full rounded-full border pl-9 pr-3 text-xs outline-none ${
                      dark ? 'border-[#1c6246] bg-[#041910] text-white' : 'border-border bg-background text-heading'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {headerRight}
                <button
                  type="button"
                  aria-label={dark ? 'Light theme' : 'Dark theme'}
                  onClick={toggleTheme}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border hover:border-primary"
                >
                  {dark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>

            {drawerOpen && (
              <div className={`max-h-[60vh] overflow-y-auto rounded-[20px] border p-4 lg:hidden ${dark ? 'border-[#17523a] bg-[#072b1c]' : 'border-border bg-surface shadow-lg'}`}>
                {navList}
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    </DarkModeWipe>
  );
}
