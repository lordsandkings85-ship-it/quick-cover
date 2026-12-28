import { Suspense, lazy, useEffect, useState } from 'react';
import { Car, HeartPulse, Home as HomeIcon, Plane, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const LazyShieldScene = lazy(() => import('./ShieldScene'));

function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function GoldenShieldSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 250"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="qc-gold-shield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE9A6" />
          <stop offset="38%" stopColor="#FFBB00" />
          <stop offset="78%" stopColor="#D99A00" />
          <stop offset="100%" stopColor="#9A6700" />
        </linearGradient>
        <linearGradient id="qc-gold-inner" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFF8E1" />
          <stop offset="45%" stopColor="#FFD666" />
          <stop offset="100%" stopColor="#E5A800" />
        </linearGradient>
        <linearGradient id="qc-gold-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF3C4" />
          <stop offset="100%" stopColor="#B77900" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="232" rx="82" ry="11" fill="#B77900" opacity="0.18" />
      <path
        d="M110 8 L200 42 V122 C200 181 160 223 110 244 C60 223 20 181 20 122 V42 Z"
        fill="url(#qc-gold-edge)"
      />
      <path
        d="M110 18 L190 48 V121 C190 174 154 212 110 232 C66 212 30 174 30 121 V48 Z"
        fill="url(#qc-gold-shield)"
      />
      <path
        d="M110 34 L176 59 V121 C176 164 146 197 110 214 C74 197 44 164 44 121 V59 Z"
        fill="url(#qc-gold-inner)"
      />
      <path
        d="M110 44 L168 66 V120 C168 158 141 189 110 204 C79 189 52 158 52 120 V66 Z"
        fill="#FFFDF5"
        opacity="0.2"
      />
      <path
        d="M78 124 L101 147 L146 99"
        fill="none"
        stroke="#0F172A"
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M58 62 L110 42" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

interface FloatingCategory {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  position: string;
  motion: string;
}

const FLOATING_CATEGORIES: FloatingCategory[] = [
  {
    icon: Car,
    title: 'Car & Bike Cover',
    subtitle: 'Motor protection',
    position: 'left-0 top-12 sm:left-1 sm:top-16',
    motion: 'qc-float',
  },
  {
    icon: HeartPulse,
    title: 'Health Cover',
    subtitle: 'Individual & family',
    position: 'right-0 top-12 sm:right-1 sm:top-16',
    motion: 'qc-float-delayed',
  },
  {
    icon: Plane,
    title: 'Travel Cover',
    subtitle: 'Domestic & global',
    position: 'bottom-10 left-0 sm:bottom-12 sm:left-1',
    motion: 'qc-float-delayed',
  },
  {
    icon: HomeIcon,
    title: 'Life & Home',
    subtitle: 'Family protection',
    position: 'bottom-10 right-0 sm:bottom-12 sm:right-1',
    motion: 'qc-float',
  },
];

/**
 * Hero protection shield: interactive golden 3D shield on capable desktop
 * browsers (lazy loaded, disabled for reduced motion) with floating
 * insurance-category cards around it on a soft white / pale-gold backdrop.
 */
export function HeroShieldVisual() {
  const [use3D, setUse3D] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    setUse3D(!reduced && window.innerWidth >= 768 && supportsWebGL());
  }, []);

  return (
    <div
      role="img"
      aria-label="Golden protection shield surrounded by floating cards for motor, health, travel, life, home and business insurance"
      className="relative"
    >
      <div className="relative overflow-hidden rounded-card-lg border border-primary/35 bg-gradient-to-br from-primary-soft via-white to-[#FFF1C7] p-4 text-heading shadow-card sm:p-6">
        {/* Soft decorative backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#FFE7A3]/60 blur-3xl" />

        {/* Panel header */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep">
            QuickCover Protection Shield
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/40 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-heading">
            <Sparkles className="h-3 w-3 text-brand-deep" aria-hidden="true" />
            7 insurance categories
          </span>
        </div>

        {/* Shield stage */}
        <div className="relative mt-2 h-64 sm:h-80">
          <div className="absolute inset-0 flex items-center justify-center">
            {use3D ? (
              <div className="h-full w-full">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center">
                      <GoldenShieldSvg className="h-44 w-auto drop-shadow-[0_18px_28px_rgba(183,121,0,0.35)] sm:h-52" />
                    </div>
                  }
                >
                  <LazyShieldScene
                    variant="default"
                    interactive
                    compact
                    onContextLost={() => setUse3D(false)}
                  />
                </Suspense>
              </div>
            ) : (
              <div className="relative flex items-center justify-center">
                <div aria-hidden="true" className="absolute h-40 w-40 rounded-full bg-primary/25 blur-2xl" />
                <GoldenShieldSvg className="relative h-48 w-auto drop-shadow-[0_18px_28px_rgba(183,121,0,0.35)] sm:h-56" />
              </div>
            )}
          </div>

          {FLOATING_CATEGORIES.map(({ icon: Icon, title, subtitle, position, motion }) => (
            <div
              key={title}
              aria-hidden="true"
              className={`${position} ${motion} absolute z-10 flex max-w-[142px] items-center gap-2 rounded-2xl border border-primary/30 bg-white/95 px-2.5 py-2 shadow-card backdrop-blur-sm sm:max-w-[172px] sm:gap-2.5 sm:px-3 sm:py-2.5`}
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-navy sm:h-9 sm:w-9">
                <Icon className="h-4 w-4" strokeWidth={2} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[11px] font-bold text-heading sm:text-xs">
                  {title}
                </span>
                <span className="hidden truncate text-[10px] text-muted sm:block">{subtitle}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Panel footer */}
        <div className="relative z-10 mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-primary/25 pt-3 text-[11px] font-semibold text-body">
          <span>Car · Bike · Health · Life · Travel · Home · Business</span>
          <span className="text-muted">{use3D ? 'Move pointer to tilt' : 'Lightweight visual mode'}</span>
        </div>
      </div>
    </div>
  );
}
