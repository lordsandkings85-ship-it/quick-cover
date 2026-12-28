import { Component, ReactNode, Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Shield, ShieldCheck } from 'lucide-react';
import { LoaderVariant } from '../../lib/uiStore';
import { LoaderText } from './LoaderText';
import { LoaderProgress } from './LoaderProgress';

const LazyShieldScene = lazy(() => import('./ShieldScene'));

const VARIANT_META: Record<
  LoaderVariant,
  {
    eyebrow: string;
    message: string;
    sceneVariant: 'default' | 'rings' | 'document' | 'success';
  }
> = {
  initial: {
    eyebrow: 'QUICKCOVER',
    message: 'Preparing your protection experience...',
    sceneVariant: 'default',
  },
  page: {
    eyebrow: 'LOADING',
    message: 'Loading...',
    sceneVariant: 'default',
  },
  quote: {
    eyebrow: 'QUOTE ENGINE',
    message: 'Calculating your insurance options...',
    sceneVariant: 'rings',
  },
  policy: {
    eyebrow: 'POLICY DESK',
    message: 'Processing policy information...',
    sceneVariant: 'document',
  },
  claim: {
    eyebrow: 'CLAIMS DESK',
    message: 'Submitting your claim...',
    sceneVariant: 'document',
  },
  success: {
    eyebrow: 'VERIFIED',
    message: 'Successfully completed.',
    sceneVariant: 'success',
  },
  dashboard: {
    eyebrow: 'DASHBOARD',
    message: 'Preparing your dashboard...',
    sceneVariant: 'default',
  },
};

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function CssShieldFallback({
  variant = 'default',
  size = 'lg',
}: {
  variant?: 'default' | 'rings' | 'document' | 'success';
  size?: 'sm' | 'lg';
}) {
  const dim = size === 'sm' ? 'w-14 h-14' : 'w-24 h-24';
  const iconDim = size === 'sm' ? 'w-7 h-7' : 'w-12 h-12';
  return (
    <div className={`relative flex items-center justify-center ${dim}`} aria-hidden="true">
      {variant === 'rings' && (
        <span className="absolute inset-[-10px] rounded-full border-2 border-[#FFBB00]/35 border-t-[#FFBB00] animate-spin" />
      )}
      <span className="absolute inset-0 rounded-3xl bg-[#FFBB00]/20 blur-xl" />
      <div
        className={`relative ${dim} rounded-3xl bg-gradient-to-br from-[#FFD666] via-[#FFBB00] to-[#B77900] p-[2px] shadow-2xl`}
      >
        <div className="w-full h-full rounded-[22px] bg-[#0F172A] flex items-center justify-center">
          {variant === 'success' ? (
            <ShieldCheck className={`${iconDim} text-emerald-400`} strokeWidth={2} />
          ) : (
            <Shield className={`${iconDim} text-[#FFBB00]`} strokeWidth={1.8} />
          )}
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse" aria-label="Preparing your dashboard">
      <div className="h-8 w-64 rounded-xl bg-slate-200" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((k) => (
          <div key={k} className="h-28 rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="h-3 w-20 rounded bg-slate-200" />
            <div className="h-7 w-28 rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="h-72 rounded-3xl bg-white border border-slate-200" />
    </div>
  );
}

export interface GlobalLoaderProps {
  active: boolean;
  variant?: LoaderVariant;
  message?: string | null;
  progress?: number | null;
}

export function GlobalLoader({ active, variant = 'initial', message, progress }: GlobalLoaderProps) {
  const prefersReduced = useReducedMotion();
  const [allow3D, setAllow3D] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);

  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    setAllow3D(!prefersReduced && isDesktop && canUseWebGL());
  }, [prefersReduced]);

  const meta = VARIANT_META[variant];
  const displayMessage = message || meta.message;

  if (variant === 'dashboard') {
    return active ? <DashboardSkeleton /> : null;
  }

  const isCompact = variant === 'page';

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={
            isCompact
              ? 'fixed inset-0 z-[70] flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs pointer-events-auto'
              : 'fixed inset-0 z-[80] flex flex-col items-center justify-center gap-6 bg-[#0F172A] px-6'
          }
        >
          <div className={isCompact ? 'rounded-3xl bg-[#0F172A] border border-slate-800 px-8 py-6 flex flex-col items-center gap-4 shadow-2xl' : 'flex flex-col items-center gap-5'}>
            <div className={isCompact ? 'w-24 h-24 flex items-center justify-center' : 'w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center'}>
              {allow3D && !sceneFailed ? (
                <WebGLErrorBoundary fallback={<CssShieldFallback variant={meta.sceneVariant} size={isCompact ? 'sm' : 'lg'} />}>
                  <Suspense fallback={<CssShieldFallback variant={meta.sceneVariant} size={isCompact ? 'sm' : 'lg'} />}>
                    <LazyShieldScene
                      variant={meta.sceneVariant}
                      compact={isCompact}
                      onContextLost={() => setSceneFailed(true)}
                    />
                  </Suspense>
                </WebGLErrorBoundary>
              ) : (
                <CssShieldFallback variant={meta.sceneVariant} size={isCompact ? 'sm' : 'lg'} />
              )}
            </div>

            <LoaderText eyebrow={meta.eyebrow} message={displayMessage} />
            {variant !== 'success' && <LoaderProgress progress={progress} />}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
