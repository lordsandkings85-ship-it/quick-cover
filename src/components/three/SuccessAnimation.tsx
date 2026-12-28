import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

export function SuccessAnimation({ message = 'Successfully completed.' }: { message?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center gap-3 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center text-emerald-400 shadow-lg">
        <ShieldCheck className="w-9 h-9" strokeWidth={2} aria-hidden="true" />
      </div>
      <p className="font-display text-sm sm:text-base font-bold text-white">{message}</p>
    </motion.div>
  );
}
