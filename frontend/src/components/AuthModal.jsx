import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Chrome, Sparkles, Crown } from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function AuthModal({ open, onClose }) {
  const { user, setUser, setRole, pushToast } = useQueue();

  if (!open) return null;

  const handleRoleSignIn = (name, email, nextRole, assignedCentreId = null) => {
    setUser({
      name,
      email,
      provider: 'Firebase OAuth',
      assignedCentreId: assignedCentreId || user.assignedCentreId || 'hosp-1',
    });
    if (nextRole) setRole(nextRole);
    pushToast('Signed In', `${name} (${nextRole.replace('_', ' ')})`, 'success');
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
              Firebase OAuth &amp; Role Access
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
              handleRoleSignIn('Aarav Sharma', 'aarav.sharma@queueless.in', 'citizen')
            }
            className="mt-4 w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition shadow-sm"
          >
            <Chrome className="w-4 h-4" />
            Continue with Google (Firebase)
          </button>

          <div className="mt-5 pt-4 border-t border-slate-200/80">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-sky-600" />
              Workspace Role Switch
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  handleRoleSignIn('Platform Owner', 'owner@queueless.in', 'super_admin')
                }
                className="col-span-2 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-800 flex items-center justify-center gap-1.5 hover:bg-amber-500/25"
              >
                <Crown className="w-3.5 h-3.5" />
                Super Admin (Full Platform)
              </button>
              <button
                onClick={() =>
                  handleRoleSignIn('Dr. Meera Rao', 'admin@hospital.gov.in', 'admin', 'hosp-1')
                }
                className="py-2 rounded-xl glass-pill text-xs font-semibold text-slate-700 hover:border-sky-500/40"
              >
                Hospital Admin
              </button>
              <button
                onClick={() =>
                  handleRoleSignIn('Rajesh Verma', 'manager@bank.in', 'admin', 'bank-1')
                }
                className="py-2 rounded-xl glass-pill text-xs font-semibold text-slate-700 hover:border-sky-500/40"
              >
                Bank Admin
              </button>
              <button
                onClick={() =>
                  handleRoleSignIn('Aarav Sharma', 'aarav.sharma@queueless.in', 'citizen')
                }
                className="col-span-2 py-2 rounded-xl glass-pill text-xs font-semibold text-slate-700 hover:border-sky-500/40"
              >
                Citizen User
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
