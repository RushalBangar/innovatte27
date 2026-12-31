import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Mic } from 'lucide-react';
import { QueueProvider, useQueue } from './context/QueueContext';
import AmbientBackground from './components/AmbientBackground';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import DiscoverView from './components/DiscoverView';
import LandingView from './components/LandingView';
import MyTokenView from './components/MyTokenView';
import BookTokenModal from './components/BookTokenModal';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import VoiceAssistantModal from './components/VoiceAssistantModal';
import ToastStack from './components/ToastStack';

const AdminView = lazy(() => import('./components/AdminView'));
const SuperAdminView = lazy(() => import('./components/SuperAdminView'));
const AnalyticsView = lazy(() => import('./components/AnalyticsView'));
const KioskView = lazy(() => import('./components/KioskView'));
const TvDisplayView = lazy(() => import('./components/TvDisplayView'));

function ViewFallback() {
  return (
    <div className="glass rounded-3xl p-8 text-center text-xs font-semibold text-slate-500 animate-pulse">
      Loading module...
    </div>
  );
}

const TAB_PATHS = {
  landing: '/',
  discover: '/discover',
  token: '/token',
  admin: '/admin',
  super_admin: '/super',
  analytics: '/ai',
  kiosk: '/kiosk',
  tv: '/tv',
};

const PATH_TO_TAB = Object.fromEntries(
  Object.entries(TAB_PATHS).map(([tab, path]) => [path, tab])
);

function getInitialTab() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_TAB[path] || 'landing';
}

function AppShell() {
  const { role, setRole } = useQueue();
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [bookingCentre, setBookingCentre] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Push tab changes into browser URL so /tv, /kiosk, /discover are bookmarkable & Back works
  useEffect(() => {
    const desired = TAB_PATHS[activeTab] || '/';
    if (window.location.pathname !== desired) {
      window.history.pushState({ tab: activeTab }, '', desired);
    }
  }, [activeTab]);

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      const next = getInitialTab();
      setActiveTab(next);
      if (['admin', 'super_admin', 'analytics', 'kiosk', 'tv'].includes(next)) {
        setRole(next);
      } else {
        setRole('citizen');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setRole]);

  const hydratedRef = useRef(false);
  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      const initial = getInitialTab();
      if (['admin', 'super_admin', 'analytics', 'kiosk', 'tv'].includes(initial)) {
        setRole(initial);
        return;
      }
    }
    if (role === 'admin') setActiveTab('admin');
    else if (role === 'super_admin') setActiveTab('super_admin');
    else if (role === 'analytics') setActiveTab('analytics');
    else if (role === 'kiosk') setActiveTab('kiosk');
    else if (role === 'tv') setActiveTab('tv');
    else if (role === 'citizen' && ['admin', 'super_admin', 'analytics', 'kiosk', 'tv'].includes(activeTab)) {
      setActiveTab('discover');
    }
  }, [role]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-10 relative">
      <AmbientBackground />
      <TopBar
        onOpenAuth={() => setAuthOpen(true)}
        installPrompt={installPrompt}
        onInstall={handleInstall}
        onGoHome={() => {
          setRole('citizen');
          setActiveTab('landing');
        }}
      />
      <ToastStack />

      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-4">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === 'landing' && (
            <LandingView
              onEnterApp={() => setActiveTab('discover')}
              onOpenAdmin={() => {
                setRole('admin');
                setActiveTab('admin');
              }}
            />
          )}
          {activeTab === 'discover' && (
            <DiscoverView onSelectCentre={(c) => setBookingCentre(c)} />
          )}
          {activeTab === 'token' && (
            <MyTokenView onGoDiscover={() => setActiveTab('discover')} />
          )}
          <Suspense fallback={<ViewFallback />}>
            {activeTab === 'admin' && (
              <ProtectedRoute
                allowedRoles={['admin', 'super_admin']}
                title="Counter Admin Sign-In"
                description="Sign in with an admin account to manage live counters, verify QR tokens, and call visitors."
                onOpenAuth={() => setAuthOpen(true)}
                onFallback={() => {
                  setRole('citizen');
                  setActiveTab('discover');
                }}
              >
                <AdminView />
              </ProtectedRoute>
            )}
            {activeTab === 'super_admin' && (
              <ProtectedRoute
                allowedRoles={['super_admin']}
                title="Super Admin Console"
                description="Platform-wide centre onboarding and admin assignment require the super_admin role."
                onOpenAuth={() => setAuthOpen(true)}
                onFallback={() => {
                  setRole('citizen');
                  setActiveTab('discover');
                }}
              >
                <SuperAdminView />
              </ProtectedRoute>
            )}
            {activeTab === 'analytics' && <AnalyticsView />}
            {activeTab === 'kiosk' && <KioskView />}
            {activeTab === 'tv' && <TvDisplayView />}
          </Suspense>
        </motion.div>
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Floating Voice Assistant Button (Marathi / Hindi / English) */}
      <button
        onClick={() => setVoiceOpen(true)}
        className="fixed right-4 bottom-24 md:bottom-6 z-40 w-12 h-12 rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 text-white shadow-lg shadow-sky-500/30 flex items-center justify-center hover:brightness-110 active:scale-95 transition"
        title="Voice Assistant (Marathi / Hindi / English)"
        aria-label="Open Voice Assistant"
      >
        <Mic className="w-5 h-5" />
      </button>

      <VoiceAssistantModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onNavigate={(tab) => {
          setRole(tab === 'analytics' ? 'analytics' : 'citizen');
          setActiveTab(tab);
        }}
      />

      <BookTokenModal
        centre={bookingCentre}
        onClose={() => setBookingCentre(null)}
        onBooked={() => setActiveTab('token')}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueueProvider>
        <AppShell />
      </QueueProvider>
    </MotionConfig>
  );
}
