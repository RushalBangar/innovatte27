import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QueueProvider, useQueue } from './context/QueueContext';
import AmbientBackground from './components/AmbientBackground';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import DiscoverView from './components/DiscoverView';
import LandingView from './components/LandingView';
import MyTokenView from './components/MyTokenView';
import AdminView from './components/AdminView';
import SuperAdminView from './components/SuperAdminView';
import AnalyticsView from './components/AnalyticsView';
import KioskView from './components/KioskView';
import BookTokenModal from './components/BookTokenModal';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import ToastStack from './components/ToastStack';

function AppShell() {
  const { role, setRole } = useQueue();
  const [activeTab, setActiveTab] = useState('landing');
  const [bookingCentre, setBookingCentre] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Sync top-bar role switcher with activeTab
  useEffect(() => {
    if (role === 'admin') setActiveTab('admin');
    else if (role === 'super_admin') setActiveTab('super_admin');
    else if (role === 'analytics') setActiveTab('analytics');
    else if (role === 'kiosk') setActiveTab('kiosk');
    else if (role === 'citizen' && ['admin', 'super_admin', 'analytics', 'kiosk'].includes(activeTab)) {
      setActiveTab('discover');
    }
  }, [role]);

  // Capture PWA install prompt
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
    <div className="min-h-screen pb-28 relative">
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
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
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
          </motion.div>
        </AnimatePresence>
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
    <QueueProvider>
      <AppShell />
    </QueueProvider>
  );
}
