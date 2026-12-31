import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useUiStore } from '../../lib/uiStore';

const TONE_STYLES = {
  success: 'bg-[#072b1c] border-[#17523a] text-[#e4ede8] shadow-[var(--shadow-card)]',
  info: 'bg-[#072b1c] border-[#1c6246] text-white shadow-[var(--shadow-card)]',
  warning: 'bg-[#3d200a] border-[#aa5b28] text-[#fdf2ec] shadow-[var(--shadow-card)]',
  error: 'bg-[#451314] border-[#dc2626] text-[#fef2f2] shadow-[var(--shadow-card)]',
};

const TONE_ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

/**
 * Stacked notification deck (Toast Stack) with depth scaling,
 * vertical offset layering, and swipe-to-dismiss support.
 */
export function ToastContainer() {
  const { toasts, dismissToast } = useUiStore();
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="qc-group-fade fixed bottom-5 right-5 z-[90] flex flex-col-reverse gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.slice(-4).map((t, idx, arr) => {
          const depth = arr.length - 1 - idx;
          const Icon = TONE_ICONS[t.tone];
          return (
            <motion.div
              key={t.id}
              layout
              drag={prefersReduced ? false : 'x'}
              dragConstraints={{ left: 0, right: 160 }}
              dragElastic={0.18}
              onDragEnd={(_e, info) => {
                if (info.offset.x > 80) dismissToast(t.id);
              }}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.94 }}
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: Math.max(0.7, 1 - depth * 0.1),
                      y: 0,
                      scale: Math.max(0.92, 1 - depth * 0.03),
                    }
              }
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 64, scale: 0.92 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${TONE_STYLES[t.tone]}`}
              style={{ zIndex: 90 - depth }}
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
              <span className="flex-1 leading-relaxed">{t.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-75 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
