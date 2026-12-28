import { ReactNode } from 'react';
import { Breadcrumb, type BreadcrumbItem } from './ui/Navigation';

export interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
  breadcrumbs?: BreadcrumbItem[];
  children?: ReactNode;
}

/**
 * PageHero (historically PageHeader) — shared public page masthead with
 * optional breadcrumbs, badge and right-aligned slot (search, actions, etc.).
 */
export function PageHeader({ eyebrow, title, description, badge, breadcrumbs, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid opacity-50" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} className="mb-5" />}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">{eyebrow}</span>
              {badge && (
                <span className="rounded-full bg-primary-tint px-2.5 py-0.5 text-[11px] font-bold text-heading">
                  {badge}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-body">{description}</p>
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </div>
    </section>
  );
}

/** Spec alias used by Phase 2 public pages. */
export const PageHero = PageHeader;
export type { BreadcrumbItem };
