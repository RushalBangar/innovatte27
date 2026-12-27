import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Clock,
  BrainCircuit,
  Building2,
  Landmark,
  ShoppingBasket,
  FileCheck2,
  ShieldCheck,
  BellRing,
  MonitorSmartphone,
  Globe,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function LandingView({ onEnterApp, onOpenAdmin }) {
  const { t } = useQueue();
  const steps = [
    {
      num: '01',
      title: 'Select Service Centre',
      desc: 'Find nearby hospitals, banks, ration stores, or RTO offices with live crowd levels.',
    },
    {
      num: '02',
      title: 'Book Smart Token',
      desc: 'Get an instant QR token assigned to the fastest counter via AI load balancing.',
    },
    {
      num: '03',
      title: 'Track Live Wait Time',
      desc: 'See people ahead, currently serving token, and ML-predicted wait range.',
    },
    {
      num: '04',
      title: 'Arrive Just in Time',
      desc: 'Receive turn-approaching alerts so you never waste hours in crowded lobbies.',
    },
  ];

  const aiFeatures = [
    {
      icon: Clock,
      title: 'Conformal Wait-Time Ranges',
      desc: 'Uses split conformal prediction to show wait ranges alongside empirical coverage. Current numbers run on synthetic demo data pending a real clinic pilot.',
      color: 'text-sky-600',
    },
    {
      icon: BrainCircuit,
      title: 'Hybrid Walk-In & Online Quota',
      desc: 'District hospitals serve mostly walk-ins. Each centre configures its own walk-in vs. online share so remote bookings never take all early slots.',
      color: 'text-indigo-600',
    },
    {
      icon: ShieldCheck,
      title: 'On-Site Check-In & Staff Priority',
      desc: 'Remote tokens require on-site check-in by staff before a queue-position deadline. Elderly & PwD priority stays pending until staff approve it.',
      color: 'text-emerald-600',
    },
    {
      icon: MonitorSmartphone,
      title: 'Non-Stalling Missed Turns',
      desc: 'Counters never freeze waiting for absent visitors. Missed patients are re-queued 3 spots later while the next checked-in person is called immediately.',
      color: 'text-teal-600',
    },
  ];

  const sectors = [
    { icon: Building2, name: 'Government Hospitals', sub: 'OPD, Blood Lab & Pharmacy' },
    { icon: Landmark, name: 'Public & Rural Banks', sub: 'Cash, KYC & Pension Desks' },
    { icon: ShoppingBasket, name: 'Ration (Rashan) Stores', sub: 'Grain Distribution & e-KYC' },
    { icon: FileCheck2, name: 'Govt & RTO Offices', sub: 'Licenses & Document Seva' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="glass-strong rounded-3xl p-6 sm:p-9 relative overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/12 border border-sky-500/25 text-sky-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {t.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mt-4 leading-[1.12]">
              {t.heroTitlePrefix}{' '}
              <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-teal-600 bg-clip-text text-transparent">
                QueueLess
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              {t.heroSub}
            </p>

            <div className="mt-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2 text-xs text-rose-800">
              <strong>Medical emergency?</strong> Do not book a token — go straight to{' '}
              <strong>Casualty / ER</strong> or call <strong>108 / 112</strong>.
            </div>
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <button
                onClick={onEnterApp}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 text-white font-extrabold text-sm shadow-lg shadow-sky-500/25 hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2"
              >
                {t.launchAppBtn}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenAdmin}
                className="hidden sm:inline-flex px-6 py-3.5 rounded-2xl glass-pill text-slate-800 font-bold text-sm hover:bg-white transition items-center justify-center gap-2"
              >
                <BellRing className="w-4 h-4 text-indigo-600" />
                {t.operatorConsoleBtn}
              </button>
            </div>
          </div>

          {/* Floating Live Token Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/80 border border-white shadow-xl shadow-sky-900/10 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                  Live Smart Token
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Synthetic Demo Preview
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    OPD-024
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    District Civil Hospital · Counter 2
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Est. Wait</p>
                  <p className="text-lg font-extrabold text-sky-600">14–18m</p>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-semibold">Currently Serving: OPD-019</span>
                <span className="text-indigo-600 font-bold">5 ahead</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Sectors */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {sectors.map((sec, idx) => {
          const Icon = sec.icon;
          return (
            <motion.div
              key={sec.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass rounded-3xl p-4"
            >
              <div className="w-10 h-10 rounded-2xl bg-sky-500/12 border border-sky-500/20 flex items-center justify-center">
                <Icon className="w-5 h-5 text-sky-600" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mt-3">{sec.name}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{sec.sub}</p>
            </motion.div>
          );
        })}
      </section>

      {/* How It Works */}
      <section className="glass rounded-3xl p-5 sm:p-7">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
          How QueueLess Works
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {steps.map((st) => (
            <div
              key={st.num}
              className="rounded-2xl bg-white/65 border border-slate-200/80 p-4"
            >
              <span className="text-xs font-extrabold text-sky-600">{st.num}</span>
              <h3 className="font-bold text-sm text-slate-900 mt-1">{st.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {aiFeatures.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass glass-card-hover rounded-3xl p-5 flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-2xl bg-white/80 border border-slate-200 flex items-center justify-center shrink-0">
                <Icon className={`w-5 h-5 ${feat.color}`} />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900">
                  {feat.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Industries & Product Footer */}
      <footer className="glass-strong rounded-3xl p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-slate-200/80">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 flex items-center justify-center shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-base text-slate-900">QueueLess</span>
            </div>
            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
              Enterprise-grade AI queue intelligence for public services, reducing wait-time
              uncertainty and lobby overcrowding.
            </p>
          </div>

          {/* Industries Served */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              Industries Served
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li>Hospitals &amp; Diagnostic Labs</li>
              <li>Public &amp; Commercial Banks</li>
              <li>Ration (PDS) Distribution Centres</li>
              <li>Government &amp; RTO Offices</li>
            </ul>
          </div>

          {/* Platform Capabilities */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              Platform
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li>AI Wait-Time &amp; Crowd Forecasting</li>
              <li>Smart Counter Load Balancing</li>
              <li>Walk-In Kiosk &amp; QR Verification</li>
              <li>Priority &amp; Medical Triage Routing</li>
            </ul>
          </div>

          {/* Accessibility & Standards */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              Standards &amp; Access
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-600" />
                English, Hindi &amp; Marathi UI
              </li>
              <li>Mobile-First Installable PWA</li>
              <li>Offline-Resilient Token Fallback</li>
              <li>Firebase OAuth &amp; Role Access</li>
            </ul>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>QueueLess — AI Public Queue Management Platform</span>
          <span>© 2026–2027 QueueLess Systems · All Rights Reserved</span>
        </div>
      </footer>
    </div>
  );
}
