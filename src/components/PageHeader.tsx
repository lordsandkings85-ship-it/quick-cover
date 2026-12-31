import { ReactNode, useRef } from 'react';
import { Breadcrumb, type BreadcrumbItem } from './ui/Navigation';
import { usePageHeroParallax } from './motion/GsapMotion';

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
  const heroRef = useRef<HTMLElement>(null);
  usePageHeroParallax(heroRef);

  return (
    <section ref={heroRef} id="page-hero" className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="gsap-hero-aura pointer-events-none absolute -top-32 right-[-6%] h-[360px] w-[360px] rounded-full bg-primary/14 blur-3xl will-change-transform"
      />
      <div className="relative w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12 xl:px-14 2xl:px-16">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} className="mb-4" />}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="gsap-hero-copy-block lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="type-overline text-brand-deep dark:text-primary">
                {eyebrow}
              </span>
              {badge && (
                <span className="rounded-full border border-primary/35 bg-primary-soft px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-heading dark:bg-[#0c3825] dark:text-[#f29a63]">
                  {badge}
                </span>
              )}
            </div>
            <h1 className="type-display max-w-4xl">
              {title}
            </h1>
            <p className="type-lead mt-3 max-w-2xl">{description}</p>
          </div>
          {children && (
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Spec alias used by Phase 2 public pages. */
export const PageHero = PageHeader;
export type { BreadcrumbItem };
