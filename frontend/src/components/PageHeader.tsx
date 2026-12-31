import { Suspense, lazy, ReactNode, useRef } from 'react';
import { Breadcrumb, type BreadcrumbItem } from './ui/Navigation';
import { TextDecode } from './motion/MotionPrimitives';
import { usePageHeroParallax } from './motion/GsapMotion';
import { useUiStore } from '../lib/uiStore';
import { translateUiLabel } from '../lib/translations';

const LazyDotGrid = lazy(() => import('./react-bits/DotGrid'));

export interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
  breadcrumbs?: BreadcrumbItem[];
  precisionGrid?: boolean;
  children?: ReactNode;
}

/**
 * Editorial PageHero shared across all public pages and internal portals.
 * Uses the QuickCover Heritage Evergreen (#072B1C) + Terracotta Copper (#AA5B28) + Flame (#DA6119) identity with
 * full Light & Dark theme support and fluid clamp() display typography.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  breadcrumbs,
  precisionGrid = false,
  children,
}: PageHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const theme = useUiStore((s) => s.theme);
  const languageCode = useUiStore((s) => s.languageCode);
  const isDark = theme === 'dark';
  usePageHeroParallax(heroRef);
  const localizedBreadcrumbs = breadcrumbs?.map((b) => ({
    ...b,
    label: translateUiLabel(b.label, languageCode),
  }));

  return (
    <section ref={heroRef} id="page-hero" className="relative isolate overflow-hidden border-b border-border bg-surface">
      {precisionGrid && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Suspense fallback={null}>
            <LazyDotGrid
              dotSize={3}
              gap={24}
              baseColor={isDark ? '#1c6246' : '#96a99f'}
              activeColor="#da6119"
              proximity={130}
              strength={0.65}
              bounce={0.45}
              tension={0.3}
              swell={0.4}
              stretch={0.25}
              glow={0}
              fade={0.9}
              opacity={isDark ? 0.52 : 0.42}
              intro={false}
              clickShock={false}
              dpr={1}
            />
          </Suspense>
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse 68% 72% at 24% 48%, rgba(7,43,28,0.88) 28%, rgba(7,43,28,0.38) 72%, transparent 96%)'
                : 'radial-gradient(ellipse 68% 72% at 24% 48%, rgba(255,255,255,0.92) 30%, rgba(255,255,255,0.45) 72%, transparent 96%)',
            }}
          />
        </div>
      )}
      <div className="relative z-10 w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12 xl:px-14 2xl:px-16">
        {localizedBreadcrumbs && localizedBreadcrumbs.length > 0 && <Breadcrumb items={localizedBreadcrumbs} className="mb-4" />}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="type-overline text-brand-deep dark:text-primary">
                <TextDecode text={eyebrow} triggerOnView={false} />
              </span>
              {badge && (
                <span className="rounded-lg border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted dark:bg-[#0c3825] dark:text-[#f29a63]">
                  <TextDecode text={badge} triggerOnView={false} />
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
