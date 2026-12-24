import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Chrome, Sparkles, Crown, LogOut, Mail, Lock } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import {
  isSupabaseConfigured,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOutSupabase,
} from '../lib/supabase';
import { api } from '../lib/api';

export default function AuthModal({ open, onClose }) {
  const {
    user,
    setUser,
    setRole,
    isAuthenticated,
    pushToast,
    authMode,
    dbMode,
    connectionStatus,
  } = useQueue();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      pushToast(
        'Supabase Not Configured',
        'Add VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env first.',
        'warning'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const profile = await signInWithEmail(email.trim(), password);
        setUser(profile);
        if (profile.authRole && ['citizen', 'admin', 'super_admin'].includes(profile.authRole)) {
          setRole(profile.authRole);
        }
        try {
          await api.authMe();
        } catch {
          // backend may be offline
        }
        pushToast('Signed In', `Welcome back, ${profile.name}`, 'success');
        onClose();
      } else {
        const { user: created, needsConfirmation } = await signUpWithEmail(
          email.trim(),
          password,
          fullName
        );
        if (needsConfirmation) {
          pushToast(
            'Check Your Email',
            'We sent a verification link. Confirm your email, then sign in.',
            'info'
          );
          setMode('signin');
        } else if (created) {
          setUser(created);
          setRole(created.authRole || 'citizen');
          pushToast('Account Created', `Welcome to QueueLess, ${created.name}!`, 'success');
          onClose();
        }
      }
      setPassword('');
    } catch (err) {
      pushToast('Authentication Failed', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured) {
      handleRoleSignIn('Aarav Sharma', 'aarav.sharma@queueless.in', 'citizen');
      pushToast(
        'Demo Profile Active',
        'Add VITE_SUPABASE_* values in frontend/.env to enable real Supabase OAuth.',
        'info'
      );
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      pushToast('Google Sign-In Failed', err.message, 'warning');
      setLoading(false);
    }
  };

  const handleRoleSignIn = (name, nextEmail, nextRole, assignedCentreId = null) => {
    setUser({
      name,
      email: nextEmail,
      provider: 'Demo Mode (Supabase Ready)',
      authRole: nextRole,
      assignedCentreId: assignedCentreId || user.assignedCentreId || 'hosp-1',
    });
    if (nextRole) setRole(nextRole);
    pushToast('Signed In', `${name} (${nextRole.replace('_', ' ')})`, 'success');
    onClose();
  };

  const handleSignOut = async () => {
    try {
      await signOutSupabase();
      setUser({
        name: 'Guest Citizen',
        email: 'guest@queueless.in',
        provider: 'Signed Out',
        authRole: 'citizen',
        assignedCentreId: 'hosp-1',
      });
      setRole('citizen');
      pushToast('Signed Out', 'You are now browsing as guest.', 'info');
      onClose();
    } catch (err) {
      pushToast('Sign-Out Failed', err.message, 'warning');
    }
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
          className="w-full max-w-sm glass-strong rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600">
              <ShieldCheck className="w-4 h-4" />
              {isSupabaseConfigured ? 'Supabase Auth Live' : 'Supabase Auth & Demo Mode'}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl glass-pill text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-lg font-extrabold text-slate-900 mt-3">
            {isSupabaseConfigured && !isAuthenticated
              ? mode === 'signin'
                ? 'Sign In'
                : 'Create Account'
              : 'Account & Role'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isAuthenticated || !isSupabaseConfigured ? (
              <>
                Signed in as <strong className="text-slate-800">{user.email}</strong>
                {user.authRole && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 font-bold text-[10px] uppercase">
                    {user.authRole.replace('_', ' ')}
                  </span>
                )}
              </>
            ) : (
              'Sign in with email or Google to access tokens and protected panels.'
            )}
          </p>

          <div className="mt-3 rounded-2xl bg-white/65 border border-slate-200/80 px-3 py-2 flex items-center justify-between text-[11px] text-slate-600">
            <span>API: <strong className="text-slate-800">{connectionStatus}</strong></span>
            <span>DB: <strong className="text-slate-800">{dbMode}</strong></span>
            <span>Auth: <strong className="text-slate-800">{authMode}</strong></span>
          </div>

          {isSupabaseConfigured && (
            <form onSubmit={handleEmailSubmit} className="mt-4 space-y-2.5">
              {mode === 'signup' && (
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  required
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
                />
              )}
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full glass-input rounded-xl pl-9 pr-3 py-2.5 text-xs"
                />
              </div>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  minLength={6}
                  required
                  className="w-full glass-input rounded-xl pl-9 pr-3 py-2.5 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-xs hover:brightness-110 disabled:opacity-60 transition"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign In with Email'
                  : 'Create Supabase Account'}
              </button>
              <button
                type="button"
                onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                className="w-full text-[11px] font-semibold text-sky-700 hover:underline"
              >
                {mode === 'signin'
                  ? 'New here? Create an account'
                  : 'Already have an account? Sign in'}
              </button>
            </form>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="mt-3 w-full py-2.5 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-60 transition shadow-sm"
          >
            <Chrome className="w-4 h-4" />
            {loading
              ? 'Signing in...'
              : isSupabaseConfigured
              ? 'Continue with Google'
              : 'Continue with Google (Supabase Ready)'}
          </button>

          {isSupabaseConfigured && isAuthenticated && (
            <button
              onClick={handleSignOut}
              className="mt-2 w-full py-2 rounded-xl glass-pill text-xs font-semibold text-rose-600 flex items-center justify-center gap-1.5 hover:bg-rose-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          )}

          {!isSupabaseConfigured && (
            <div className="mt-5 pt-4 border-t border-slate-200/80">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-sky-600" />
                Demo Workspace Role Switch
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
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
