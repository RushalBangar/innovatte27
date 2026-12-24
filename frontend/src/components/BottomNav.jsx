import React from 'react';
import { motion } from 'framer-motion';
import { Home, Compass, Ticket, BarChart3 } from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function BottomNav({ activeTab, setActiveTab }) {
  const { t, activeUserToken, setRole } = useQueue();

  // Mobile bottom nav: Citizen-only, 4 spacious tabs (no Admin/Super/Kiosk clutter)
  const navItems = [
    { id: 'landing', label: t.home, icon: Home },
    { id: 'discover', label: t.discover, icon: Compass },
    {
      id: 'token',
      label: t.myToken,
      icon: Ticket,
      badge: activeUserToken ? 1 : 0,
    },
    { id: 'analytics', label: t.analytics, icon: BarChart3 },
  ];

  const handleSelect = (item) => {
    setRole(item.id === 'analytics' ? 'analytics' : 'citizen');
    setActiveTab(item.id);
  };

  return (
    <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 pointer-events-none">
      <div className="max-w-md mx-auto glass-strong rounded-2xl p-1.5 flex items-center justify-between pointer-events-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item)}
              className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-colors"
            >
              {isActive && (
                <motion.div
                  layoutId="bottomNavActivePill"
                  transition={{ type: 'spring', stiffness: 650, damping: 38, mass: 0.6 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-sky-500/15 via-indigo-500/12 to-teal-500/15 border border-sky-500/30 shadow-sm"
                />
              )}
              <div className="relative z-10 flex flex-col items-center gap-0.5">
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      isActive ? 'text-sky-600' : 'text-slate-500'
                    }`}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                  )}
                </div>
                <span
                  className={`text-[10px] font-bold tracking-tight ${
                    isActive ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
