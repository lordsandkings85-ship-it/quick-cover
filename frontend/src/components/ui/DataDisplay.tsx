import { KeyboardEvent, ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cx } from './utils';

/* -------------------------------------------------------------------------- */
/*  StatusBadge                                                               */
/* -------------------------------------------------------------------------- */

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-secondary text-body border-border',
  brand: 'bg-primary-soft text-brand-deep border-primary/40',
  success: 'bg-success/10 text-success-text border-success/25',
  warning: 'bg-warning/10 text-warning-text border-warning/25',
  danger: 'bg-danger/10 text-danger-text border-danger/25',
  info: 'bg-info/10 text-info-text border-info/25',
};

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  active: 'success',
  approved: 'success',
  'partially approved': 'success',
  settled: 'success',
  completed: 'success',
  resolved: 'success',
  paid: 'success',
  issued: 'success',
  verified: 'success',
  pending: 'warning',
  'documents pending': 'warning',
  'payment pending': 'warning',
  'additional information required': 'warning',
  'under review': 'info',
  submitted: 'info',
  underwriting: 'info',
  processing: 'info',
  'in review': 'info',
  registered: 'info',
  'inspection required': 'info',
  assessment: 'info',
  'settlement processing': 'info',
  rejected: 'danger',
  failed: 'danger',
  cancelled: 'danger',
  expired: 'danger',
  lapsed: 'danger',
  draft: 'neutral',
  closed: 'neutral',
  'not started': 'neutral',
};

export interface StatusBadgeProps {
  status: string;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({ status, tone, className }: StatusBadgeProps) {
  const resolved = tone ?? STATUS_TONE_MAP[status.trim().toLowerCase()] ?? 'neutral';
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none',
        BADGE_TONES[resolved],
        className,
      )}
    >
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Timeline                                                                  */
/* -------------------------------------------------------------------------- */

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  state?: 'done' | 'current' | 'upcoming';
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cx('relative space-y-6 border-l border-border pl-6', className)}>
      {items.map((item) => {
        const state = item.state ?? 'upcoming';
        return (
          <li key={item.id} aria-current={state === 'current' ? 'step' : undefined} className="relative">
            <span
              aria-hidden="true"
              className={cx(
                'absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2',
                state === 'done' && 'border-success bg-success text-white',
                state === 'current' && 'border-primary bg-primary text-white',
                state === 'upcoming' && 'border-border bg-surface',
              )}
            >
              {state === 'done' && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p
                className={cx(
                  'font-display text-sm font-bold',
                  state === 'upcoming' ? 'text-muted' : 'text-heading',
                )}
              >
                {item.title}
              </p>
              {item.timestamp && <span className="text-[11px] font-medium tabular-nums text-muted">{item.timestamp}</span>}
            </div>
            {item.description && <p className="mt-0.5 text-xs leading-relaxed text-body">{item.description}</p>}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*  ProgressBar                                                               */
/* -------------------------------------------------------------------------- */

const PROGRESS_TONES = {
  primary: 'bg-primary',
  success: 'bg-success',
  info: 'bg-info',
  warning: 'bg-warning',
  danger: 'bg-danger',
} as const;

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: keyof typeof PROGRESS_TONES;
  className?: string;
}

export function ProgressBar({ value, max = 100, label, showValue = false, tone = 'primary', className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));
  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-body">
          {label && <span>{label}</span>}
          {showValue && <span className="tabular-nums text-muted">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(max, Math.max(0, value))}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary"
      >
        <div className={cx('h-full rounded-full transition-[width] duration-300', PROGRESS_TONES[tone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pagination                                                                */
/* -------------------------------------------------------------------------- */

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
  className?: string;
}

function buildPageItems(page: number, total: number): Array<number | 'ellipsis-left' | 'ellipsis-right'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) items.push('ellipsis-left');
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push('ellipsis-right');
  items.push(total);
  return items;
}

export function Pagination({ page, totalPages, onPageChange, ariaLabel = 'Pagination', className }: PaginationProps) {
  if (totalPages <= 1) return null;
  const safePage = Math.min(totalPages, Math.max(1, page));
  const navBtn =
    'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface px-3 text-sm font-bold text-heading transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <nav aria-label={ariaLabel} className={cx('flex flex-wrap items-center justify-center gap-1.5', className)}>
      <button type="button" className={navBtn} onClick={() => onPageChange(safePage - 1)} disabled={safePage === 1} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {buildPageItems(safePage, totalPages).map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === safePage ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cx(
              'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-bold tabular-nums transition-colors',
              item === safePage
                ? 'border-navy bg-navy text-primary'
                : 'border-border bg-surface text-heading hover:border-primary',
            )}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="px-1 text-sm text-muted" aria-hidden="true">
            …
          </span>
        ),
      )}
      <button type="button" className={navBtn} onClick={() => onPageChange(safePage + 1)} disabled={safePage === totalPages} aria-label="Next page">
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tabs                                                                      */
/* -------------------------------------------------------------------------- */

export interface TabItem {
  id: string;
  label: string;
  icon?: LucideIcon;
}

export interface TabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  idPrefix?: string;
  /** `pills` = compact horizontal switcher, `grid` = icon tile grid. */
  variant?: 'pills' | 'grid';
  className?: string;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  idPrefix = 'qc-tab',
  variant = 'pills',
  className,
}: TabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const isGrid = variant === 'grid';

  const focusAndSelect = (index: number) => {
    const next = tabs[(index + tabs.length) % tabs.length];
    onChange(next.id);
    const el = listRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(`${idPrefix}-${next.id}`)}`);
    el?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      focusAndSelect(index + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusAndSelect(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusAndSelect(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusAndSelect(tabs.length - 1);
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cx(
        isGrid
          ? 'grid w-full grid-cols-4 gap-2 sm:grid-cols-7'
          : 'inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-surface-secondary p-1 no-scrollbar',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cx(
              isGrid
                ? cx(
                    'flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 py-3 text-center text-[11px] font-bold leading-tight transition-colors',
                    active
                      ? 'border-primary bg-primary-soft text-heading shadow-xs'
                      : 'border-border bg-background text-body hover:border-primary/40 hover:bg-surface hover:text-heading',
                  )
                : cx(
                    'inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-[color,background-color] duration-150',
                    active
                      ? 'bg-surface text-heading shadow-xs ring-1 ring-primary/20 dark:bg-primary dark:text-white'
                      : 'text-body hover:text-heading',
                  ),
            )}
          >
            {Icon && <Icon className={isGrid ? 'h-5 w-5' : 'h-4 w-4'} strokeWidth={1.8} aria-hidden="true" />}
            <span className="min-w-0 break-words">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dropdown                                                                  */
/* -------------------------------------------------------------------------- */

export interface DropdownItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  onSelect: () => void;
  danger?: boolean;
}

export interface DropdownProps {
  /** Accessible name for the menu. */
  label: string;
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  triggerClassName?: string;
  triggerAriaLabel?: string;
  menuClassName?: string;
}

export function Dropdown({
  label,
  trigger,
  items,
  align = 'right',
  triggerClassName,
  triggerAriaLabel,
  menuClassName,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const focusItem = (index: number) => {
    const count = items.length;
    if (count === 0) return;
    itemRefs.current[(index + count) % count]?.focus();
  };

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const handleRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const current = itemRefs.current.findIndex((el) => el === document.activeElement);
      focusItem(current === -1 ? (e.key === 'ArrowDown' ? 0 : -1) : current + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusItem(-1);
    }
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={handleRootKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
            window.setTimeout(() => focusItem(0), 0);
          }
        }}
        className={cx(
          'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full transition-colors',
          triggerClassName,
        )}
      >
        {trigger}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className={cx(
            'absolute top-full z-50 mt-2 w-72 rounded-card border border-border bg-surface p-2 shadow-dialog',
            align === 'right' ? 'right-0' : 'left-0',
            menuClassName,
          )}
        >
          {items.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  item.onSelect();
                  close();
                }}
                className={cx(
                  'flex min-h-11 w-full cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-primary-soft focus-visible:bg-primary-soft',
                  item.danger ? 'text-danger' : 'text-heading',
                )}
              >
                {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                <span className="min-w-0">
                  <span className="block font-bold">{item.label}</span>
                  {item.description && <span className="mt-0.5 block text-xs font-normal text-muted">{item.description}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { ChevronDown as DropdownChevron };
