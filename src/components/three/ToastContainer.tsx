import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useUiStore } from '../../lib/uiStore';

const TONE_STYLES = {
  success: 'bg-emerald-950 border-emerald-700 text-emerald-50',
  info: 'bg-slate-900 border-slate-700 text-white',
  warning: 'bg-amber-950 border-amber-700 text-amber-50',
  error: 'bg-rose-950 border-rose-700 text-rose-50',
};

const TONE_ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useUiStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = TONE_ICONS[t.tone];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${TONE_STYLES[t.tone]}`}
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5 text-[#FFBB00]" aria-hidden="true" />
              <span className="flex-1 leading-relaxed">{t.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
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
