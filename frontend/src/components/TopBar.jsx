import React from 'react';
import { Sparkles, Globe, UserCircle2, ShieldCheck, Radio } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { isSupabaseConfigured } from '../lib/supabase';

export default function TopBar({ onOpenAuth, installPrompt, onInstall, onGoHome }) {
  const {
    t,
    lang,
    setLang,
    role,
    setRole,
    user,
    isAuthenticated,
    connectionStatus,
    dbMode,
  } = useQueue();

  const isLive = connectionStatus === 'live';
  const authRole = user?.authRole || 'citizen';

  // In production (Supabase configured), only show operator tabs matching the user's verified role
  const roles = isSupabaseConfigured
    ? [
        { id: 'citizen', label: 'Citizen' },
        ...(isAuthenticated && (authRole === 'admin' || authRole === 'super_admin')
          ? [{ id: 'admin', label: 'Centre Admin' }]
          : []),
        ...(isAuthenticated && authRole === 'super_admin'
          ? [{ id: 'super_admin', label: 'Super Admin' }]
          : []),
        { id: 'analytics', label: 'AI' },
        { id: 'kiosk', label: 'Kiosk' },
      ]
    : [
        { id: 'citizen', label: 'Citizen' },
        { id: 'admin', label: 'Centre Admin' },
        { id: 'super_admin', label: 'Super Admin' },
        { id: 'analytics', label: 'AI' },
        { id: 'kiosk', label: 'Kiosk' },
      ];

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
      <div className="max-w-5xl mx-auto glass-strong rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition"
          title="Go to Landing Page"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 flex items-center justify-center shadow-md shadow-sky-500/25 shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 truncate">
                {t.appTitle}
              </span>
              <span
                className={`hidden xs:inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                  isLive
                    ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                    : 'bg-slate-200/70 text-slate-600 border-slate-300'
                }`}
                title={isLive ? `Live Sync · DB: ${dbMode}` : 'Offline resilient mode'}
              >
                <Radio className={`w-2.5 h-2.5 ${isLive ? 'animate-pulse' : ''}`} />
                {isLive ? 'LIVE' : 'OFFLINE'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{t.tagline}</p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1 glass-pill rounded-xl p-1">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                role === r.id
                  ? 'bg-sky-500/15 text-sky-700 border border-sky-500/35 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Actions: Install, Language, Auth */}
        <div className="flex items-center gap-1.5 shrink-0">
          {installPrompt && (
            <button
              onClick={onInstall}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-700 text-xs font-semibold transition"
            >
              {t.installApp}
            </button>
          )}

          {/* Language toggle */}
          <button
            onClick={() =>
              setLang(lang === 'en' ? 'hi' : lang === 'hi' ? 'mr' : 'en')
            }
            className="glass-pill rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:border-sky-500/40 transition"
            title="Switch Language (English / Hindi / Marathi)"
          >
            <Globe className="w-3.5 h-3.5 text-sky-600" />
            <span className="uppercase">{lang}</span>
          </button>

          {/* Operator / Profile */}
          <button
            onClick={onOpenAuth}
            className="glass-pill rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-500/40 transition"
            title={isAuthenticated ? user.email : 'Operator Sign-In'}
          >
            <UserCircle2 className="w-4 h-4 text-indigo-600" />
            <span className="hidden sm:inline max-w-[90px] truncate">
              {isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
            </span>
            {isAuthenticated && (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 hidden sm:inline" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
