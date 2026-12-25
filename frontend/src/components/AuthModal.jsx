import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  Sparkles,
  Crown,
  LogOut,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import {
  isSupabaseConfigured,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOutSupabase,
} from '../lib/supabase';
import { api } from '../lib/api';

function GoogleGIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.11c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function AuthModal({ open, onClose }) {
  const {
    user,
    setUser,
    setRole,
    isAuthenticated,
    pushToast,
    connectionStatus,
  } = useQueue();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      pushToast(
        'Supabase Not Configured',
        'Add VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY first.',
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
        'Add VITE_SUPABASE_* values to enable real Supabase OAuth.',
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

  const initials = (user?.name || 'QL')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 8 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md glass-strong rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {/* Gradient Header Strip */}
          <div className="bg-gradient-to-br from-sky-500/15 via-indigo-500/12 to-teal-500/15 border-b border-white/70 px-6 pt-5 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 block leading-none">
                    QueueLess Access
                  </span>
                  <span className="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        connectionStatus === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {connectionStatus === 'live' ? 'Cloud Connected' : 'Local / Offline Mode'}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl glass-pill text-slate-500 hover:text-slate-900 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 mt-3">
              {isSupabaseConfigured && !isAuthenticated
                ? mode === 'signin'
                  ? 'Operator & Account Sign-In'
                  : 'Create QueueLess Account'
                : 'Your Account'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Citizens can book directly without login. Sign in for Admin &amp; Super Admin access.
            </p>
          </div>

          <div className="p-6 space-y-4">
            {/* Active Signed-In Profile Card */}
            {(isAuthenticated || !isSupabaseConfigured) && (
              <div className="rounded-2xl bg-white/75 border border-slate-200/80 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                {user.authRole && (
                  <span className="px-2.5 py-1 rounded-full bg-sky-500/12 border border-sky-500/25 text-sky-700 font-bold text-[10px] uppercase shrink-0">
                    {user.authRole.replace('_', ' ')}
                  </span>
                )}
              </div>
            )}

            {/* Segmented Sign In / Sign Up Switcher */}
            {isSupabaseConfigured && !isAuthenticated && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-200/60 border border-white/80">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={`py-2 rounded-xl text-xs font-bold transition ${
                    mode === 'signin'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`py-2 rounded-xl text-xs font-bold transition ${
                    mode === 'signup'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {isSupabaseConfigured && (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      required
                      className="w-full glass-input rounded-xl pl-10 pr-3.5 py-2.5 text-xs"
                    />
                  </div>
                )}
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full glass-input rounded-xl pl-10 pr-3.5 py-2.5 text-xs"
                  />
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    minLength={6}
                    required
                    className="w-full glass-input rounded-xl pl-10 pr-10 py-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 text-white font-extrabold text-xs shadow-md shadow-sky-500/20 hover:brightness-110 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'signin'
                    ? 'Sign In with Email'
                    : 'Create Account'}
                  {!loading && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>
            )}

            {/* Divider */}
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-slate-200/80" />
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="flex-1 border-t border-slate-200/80" />
            </div>

            {/* Google OAuth Button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2.5 disabled:opacity-60 transition shadow-sm"
            >
              <GoogleGIcon />
              {loading
                ? 'Signing in...'
                : isSupabaseConfigured
                ? 'Continue with Google'
                : 'Continue with Google (Demo)'}
            </button>

            {isSupabaseConfigured && isAuthenticated && (
              <button
                onClick={handleSignOut}
                className="w-full py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5 hover:bg-rose-500/15 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}

            {!isSupabaseConfigured && (
              <div className="pt-3 border-t border-slate-200/80">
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
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
