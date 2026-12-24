import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Chrome, Sparkles, Crown, LogOut } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { isFirebaseConfigured, signInWithGoogle, signOutFirebase } from '../lib/firebase';
import { api } from '../lib/api';

export default function AuthModal({ open, onClose }) {
  const { user, setUser, setRole, pushToast, authMode, dbMode, connectionStatus } = useQueue();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured) {
      handleRoleSignIn('Aarav Sharma', 'aarav.sharma@queueless.in', 'citizen');
      pushToast(
        'Demo Profile Active',
        'Add VITE_FIREBASE_* values in frontend/.env to enable real Google OAuth.',
        'info'
      );
      return;
    }

    setLoading(true);
    try {
      const { user: fbUser } = await signInWithGoogle();
      setUser({
        ...fbUser,
        assignedCentreId: user.assignedCentreId || 'hosp-1',
      });
      try {
        await api.authMe();
      } catch {
        // backend may still be offline
      }
      pushToast('Signed In with Google', `Welcome, ${fbUser.name}`, 'success');
      onClose();
    } catch (err) {
      pushToast('Sign-In Failed', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSignIn = (name, email, nextRole, assignedCentreId = null) => {
    setUser({
      name,
      email,
      provider: isFirebaseConfigured ? 'Demo Override' : 'Demo Mode (Firebase Ready)',
      assignedCentreId: assignedCentreId || user.assignedCentreId || 'hosp-1',
    });
    if (nextRole) setRole(nextRole);
    pushToast('Signed In', `${name} (${nextRole.replace('_', ' ')})`, 'success');
    onClose();
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    setUser({
      name: 'Guest Citizen',
      email: 'guest@queueless.in',
      provider: 'Signed Out',
    });
    pushToast('Signed Out', 'You are now browsing as guest.', 'info');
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
              {isFirebaseConfigured ? 'Firebase OAuth Live' : 'Firebase OAuth & Role Access'}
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

          <div className="mt-3 rounded-2xl bg-white/65 border border-slate-200/80 px-3 py-2 flex items-center justify-between text-[11px] text-slate-600">
            <span>API: <strong className="text-slate-800">{connectionStatus}</strong></span>
            <span>DB: <strong className="text-slate-800">{dbMode}</strong></span>
            <span>Auth: <strong className="text-slate-800">{authMode}</strong></span>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="mt-4 w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-60 transition shadow-sm"
          >
            <Chrome className="w-4 h-4" />
            {loading
              ? 'Signing in...'
              : isFirebaseConfigured
              ? 'Continue with Google'
              : 'Continue with Google (Firebase Ready)'}
          </button>

          {isFirebaseConfigured && (
            <button
              onClick={handleSignOut}
              className="mt-2 w-full py-2 rounded-xl glass-pill text-xs font-semibold text-rose-600 flex items-center justify-center gap-1.5 hover:bg-rose-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          )}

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
