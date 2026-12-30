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
 * Editorial PageHero shared across all public pages and internal portals.
 * Uses the QuickCover Heritage Evergreen (#072B1C) + Terracotta Copper (#AA5B28) + Flame (#DA6119) identity with
 * full Light & Dark theme support and fluid clamp() display typography.
 */
export function PageHeader({ eyebrow, title, description, badge, breadcrumbs, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[-6%] h-[360px] w-[360px] rounded-full bg-primary/14 blur-3xl"
      />
      <div className="relative w-full px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16 xl:px-14 2xl:px-16">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} className="mb-6" />}
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep">
                {eyebrow}
              </span>
              {badge && (
                <span className="rounded-full border border-primary/40 bg-primary-soft px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-heading">
                  {badge}
                </span>
              )}
            </div>
            <h1 className="font-display text-[clamp(2.15rem,4.6vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-heading">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-body sm:text-lg">{description}</p>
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
