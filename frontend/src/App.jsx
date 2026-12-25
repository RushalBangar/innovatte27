import React, { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig, motion } from 'framer-motion';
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
import ToastStack from './components/ToastStack';

const AdminView = lazy(() => import('./components/AdminView'));
const SuperAdminView = lazy(() => import('./components/SuperAdminView'));
const AnalyticsView = lazy(() => import('./components/AnalyticsView'));
const KioskView = lazy(() => import('./components/KioskView'));

function ViewFallback() {
  return (
    <div className="glass rounded-3xl p-8 text-center text-xs font-semibold text-slate-500 animate-pulse">
      Loading module...
    </div>
  );
}

function AppShell() {
  const { role, setRole } = useQueue();
  const [activeTab, setActiveTab] = useState('landing');
  const [bookingCentre, setBookingCentre] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    if (role === 'admin') setActiveTab('admin');
    else if (role === 'super_admin') setActiveTab('super_admin');
    else if (role === 'analytics') setActiveTab('analytics');
    else if (role === 'kiosk') setActiveTab('kiosk');
    else if (role === 'citizen' && ['admin', 'super_admin', 'analytics', 'kiosk'].includes(activeTab)) {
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
            <ProtectedRoute
              title="Sign in to view your token"
              description="Your digital queue pass, live alerts, and booking history are protected by Supabase Auth."
              onOpenAuth={() => setAuthOpen(true)}
              onFallback={() => setActiveTab('discover')}
            >
              <MyTokenView onGoDiscover={() => setActiveTab('discover')} />
            </ProtectedRoute>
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
          </Suspense>
        </motion.div>
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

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
