import React from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert, LogIn, ArrowLeft } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { isSupabaseConfigured } from '../lib/supabase';

/**
 * Guards views/tabs that require authentication and/or specific app_metadata roles.
 * When Supabase Auth is not configured yet (local demo mode), lets the workspace
 * preview switcher operate seamlessly without locking the user out.
 */
export default function ProtectedRoute({
  children,
  allowedRoles = null,
  title = 'Sign in required',
  description = 'Please sign in with your QueueLess account to access this section.',
  onOpenAuth,
  onFallback,
}) {
  const { isAuthenticated, authLoading, user } = useQueue();

  // Demo mode when VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY are not yet configured
  if (!isSupabaseConfigured) {
    return children;
  }

  if (authLoading) {
    return (
      <div className="glass rounded-3xl p-8 text-center max-w-md mx-auto mt-8">
        <div className="w-8 h-8 rounded-full border-2 border-sky-500 border-t-transparent animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-600 mt-3">
          Verifying Supabase session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-8 text-center max-w-md mx-auto mt-8"
      >
        <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-sky-600" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900 mt-4">{title}</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
          {description}
        </p>
        <div className="mt-5 flex flex-col sm:flex-row gap-2 justify-center">
          <button
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-slate-800 transition"
          >
            <LogIn className="w-4 h-4" />
            Sign In / Create Account
          </button>
          {onFallback && (
            <button
              onClick={onFallback}
              className="px-4 py-2.5 rounded-xl glass-pill text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 hover:bg-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Discover
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const verifiedRole = user?.authRole || 'citizen';
    if (!allowedRoles.includes(verifiedRole)) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-8 text-center max-w-md mx-auto mt-8"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7 text-amber-600" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mt-4">Restricted Access</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
            Your account (<strong>{user?.email}</strong>) has role{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">
              {verifiedRole}
            </code>
            . This page requires{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">
              {allowedRoles.join(' / ')}
            </code>{' '}
            in Supabase <code>app_metadata.role</code>.
          </p>
          {onFallback && (
            <button
              onClick={onFallback}
              className="mt-5 px-5 py-2.5 rounded-xl glass-pill text-xs font-bold text-slate-800 inline-flex items-center justify-center gap-1.5 hover:bg-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Discover
            </button>
          )}
        </motion.div>
      );
    }
  }

  return children;
}
