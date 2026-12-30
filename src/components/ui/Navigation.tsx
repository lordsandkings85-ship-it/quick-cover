import { FocusEvent, KeyboardEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cx } from './utils';
import { Drawer } from './Overlay';

/* -------------------------------------------------------------------------- */
/*  Shared nav pill style (used by MainNavbar and MegaMenu trigger)           */
/* -------------------------------------------------------------------------- */

export function navPillClass(active: boolean, open = false): string {
  return cx(
    'inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-3 font-display text-[13px] font-semibold transition-colors xl:px-3.5 xl:text-sm',
    active || open
      ? 'border-border bg-surface text-heading shadow-xs'
      : 'border-transparent text-body hover:bg-surface/70 hover:text-heading',
  );
}

/* -------------------------------------------------------------------------- */
/*  Breadcrumb                                                                */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-heading' : undefined}>
                  {item.label}
                </span>
              ) : (
                <a href={item.href} className="rounded transition-colors hover:text-heading">
                  {item.label}
                </a>
              )}
              {!isLast && <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/*  MegaMenu (accessible disclosure navigation panel)                         */
/* -------------------------------------------------------------------------- */

export interface MegaMenuLink {
  label: string;
  description?: string;
  meta?: string;
  icon?: LucideIcon;
  /** Hash route (e.g. "#/products/health"). Rendered as a real link. */
  href?: string;
  onSelect?: () => void;
}

export interface MegaMenuGroup {
  title: string;
  links: MegaMenuLink[];
}

export interface MegaMenuProps {
  id: string;
  label: string;
  groups: MegaMenuGroup[];
  active?: boolean;
  /** Optional footer strip inside the panel (e.g. a helper note or CTA). */
  footer?: ReactNode;
  className?: string;
  onNavigate?: () => void;
}

/**
 * Mega menu disclosure. The dropdown panel is absolutely positioned against
 * the nearest positioned ancestor (not the trigger) so it can center itself
 * under the full navigation bar: wrap the nav in a `relative` container.
 */

export function MegaMenu({ id, label, groups, active = false, footer, className, onNavigate }: MegaMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = `${id}-panel`;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const getLinks = () =>
    Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[data-mega-link]') ?? []);

  const focusLink = (index: number) => {
    const links = getLinks();
    if (links.length === 0) return;
    links[(index + links.length) % links.length]?.focus();
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      window.setTimeout(() => focusLink(0), 0);
    }
  };

  const handlePanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const links = getLinks();
      const current = links.indexOf(document.activeElement as HTMLElement);
      focusLink(current === -1 ? (e.key === 'ArrowDown' ? 0 : -1) : current + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusLink(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusLink(-1);
    }
  };

  const handleRootBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (open && !rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
  };

  return (
    <div ref={rootRef} className={className} onBlur={handleRootBlur}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={active ? 'page' : undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleTriggerKeyDown}
        className={navPillClass(active, open)}
      >
        {label}
        <ChevronDown
          className={cx('h-3.5 w-3.5 text-muted transition-transform duration-150', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-label={`${label} menu`}
          onKeyDown={handlePanelKeyDown}
          className="absolute left-0 right-0 top-full z-50 mx-auto mt-3 w-[min(860px,calc(100vw-2rem))] rounded-card border border-border bg-surface p-6 shadow-dialog"
        >
          <div className="grid gap-6 md:grid-cols-3">
            {groups.map((group) => (
              <div key={group.title}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted">{group.title}</p>
                <ul className="space-y-1">
                  {group.links.map((link) => {
                    const Icon = link.icon;
                    const inner = (
                      <>
                        {Icon && (
                          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary-soft text-brand-deep transition-colors group-hover/link:bg-primary group-hover/link:text-white">
                            <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-heading">{link.label}</span>
                            {link.meta && (
                              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-brand-deep">
                                {link.meta}
                              </span>
                            )}
                          </span>
                          {link.description && (
                            <span className="mt-0.5 block text-xs leading-relaxed text-muted">{link.description}</span>
                          )}
                        </span>
                      </>
                    );
                    const linkClass =
                      'group/link flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-primary-soft focus-visible:bg-primary-soft';
                    return (
                      <li key={link.label}>
                        {link.href ? (
                          <a
                            href={link.href}
                            data-mega-link
                            onClick={() => {
                              setOpen(false);
                              link.onSelect?.();
                              onNavigate?.();
                            }}
                            className={linkClass}
                          >
                            {inner}
                          </a>
                        ) : (
                          <button
                            type="button"
                            data-mega-link
                            onClick={() => {
                              setOpen(false);
                              link.onSelect?.();
                              onNavigate?.();
                            }}
                            className={cx(linkClass, 'w-full')}
                          >
                            {inner}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {footer && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs font-semibold text-body">
              {footer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  MobileNavigation                                                          */
/* -------------------------------------------------------------------------- */

export interface MobileNavItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  active?: boolean;
  onClick: () => void;
}

export interface MobileNavigationProps {
  id: string;
  open: boolean;
  title?: string;
  items: MobileNavItem[];
  /** Prominent primary CTA shown above the menu items (e.g. Get a Quote). */
  primaryAction?: { label: string; onClick: () => void };
  footer?: ReactNode;
  className?: string;
  onNavigate?: () => void;
}

/**
 * Accessible slide-in mobile drawer. Focus is trapped while open, Escape closes
 * it, body scroll is locked and focus returns to the trigger on close.
 */
export function MobileNavigation({
  id,
  open,
  title = 'QuickCover navigation',
  items,
  primaryAction,
  footer,
  className,
  onNavigate,
}: MobileNavigationProps) {
  return (
    <Drawer
      id={id}
      open={open}
      onClose={() => onNavigate?.()}
      title={title}
      footer={footer}
      className={className}
      closeLabel="Close navigation menu"
    >
      <nav aria-label="Mobile navigation" className="space-y-1.5">
        {primaryAction && (
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              primaryAction.onClick();
            }}
            className="mb-3 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-button bg-primary px-4 font-display text-sm font-bold text-white transition-colors hover:bg-primary-hover"
          >
            {primaryAction.label}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={item.active ? 'page' : undefined}
              onClick={() => {
                item.onClick();
                onNavigate?.();
              }}
              className={cx(
                'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-bold transition-colors',
                item.active
                  ? 'border-primary bg-primary-soft text-heading'
                  : 'border-transparent text-body hover:bg-background',
              )}
            >
              {Icon && <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </Drawer>
  );
}
