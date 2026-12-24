import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Chrome, Sparkles } from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function AuthModal({ open, onClose }) {
  const { user, setUser, setRole, pushToast } = useQueue();

  if (!open) return null;

  const handleDemoSignIn = (name, email, nextRole) => {
    setUser({
      name,
      email,
      provider: 'Firebase OAuth',
    });
    if (nextRole) setRole(nextRole);
    pushToast('Signed In', `Welcome, ${name}`, 'success');
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm glass-strong rounded-3xl p-6"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600">
              <ShieldCheck className="w-4 h-4" />
              Firebase OAuth &amp; Demo Profiles
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl glass-pill text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-lg font-extrabold text-slate-900 mt-3">Account &amp; Role</h2>
          <p className="text-xs text-slate-500 mt-1">
            Signed in as <strong className="text-slate-800">{user.email}</strong>
          </p>

          <button
            onClick={() =>
              handleDemoSignIn('Aarav Sharma', 'aarav.google@queueless.in', 'citizen')
            }
            className="mt-4 w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition shadow-sm"
          >
            <Chrome className="w-4 h-4" />
            Continue with Google (Firebase Ready)
          </button>

          <div className="mt-5 pt-4 border-t border-slate-200/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-600" />
              Workspace Role Switch
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  handleDemoSignIn('Aarav Sharma', 'citizen@queueless.in', 'citizen')
                }
                className="py-2 rounded-xl glass-pill text-xs font-semibold text-slate-700 hover:border-sky-500/40"
              >
                Citizen User
              </button>
              <button
                onClick={() =>
                  handleDemoSignIn('Dr. Meera Rao', 'admin@hospital.gov.in', 'admin')
                }
                className="py-2 rounded-xl glass-pill text-xs font-semibold text-slate-700 hover:border-sky-500/40"
              >
                Counter Admin
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
