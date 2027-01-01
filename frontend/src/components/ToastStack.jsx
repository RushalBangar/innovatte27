import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function ToastStack() {
  const { toasts } = useQueue();

  return (
    <div className="fixed top-20 right-3 left-3 sm:left-auto sm:w-80 z-[70] pointer-events-none space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'warning'
              ? AlertTriangle
              : Info;
          const accent =
            toast.tone === 'success'
              ? 'border-emerald-500/40 text-emerald-600'
              : toast.tone === 'warning'
              ? 'border-amber-500/40 text-amber-600'
              : 'border-sky-500/40 text-sky-600';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              className={`glass-strong rounded-2xl p-3.5 border pointer-events-auto flex items-start gap-2.5 ${accent}`}
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">{toast.title}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{toast.body}</p>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
