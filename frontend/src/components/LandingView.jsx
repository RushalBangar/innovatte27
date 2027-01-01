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
import { tr } from '../data/translations';

export default function LandingView({ onEnterApp, onOpenAdmin }) {
  const { t, lang } = useQueue();
  const steps = [
    { num: '01', title: t.step1Title, desc: t.step1Desc },
    { num: '02', title: t.step2Title, desc: t.step2Desc },
    { num: '03', title: t.step3Title, desc: t.step3Desc },
    { num: '04', title: t.step4Title, desc: t.step4Desc },
  ];

  const aiFeatures = [
    { icon: Clock, title: t.feat1Title, desc: t.feat1Desc, color: 'text-sky-600' },
    { icon: BrainCircuit, title: t.feat2Title, desc: t.feat2Desc, color: 'text-indigo-600' },
    { icon: ShieldCheck, title: t.feat3Title, desc: t.feat3Desc, color: 'text-emerald-600' },
    { icon: MonitorSmartphone, title: t.feat4Title, desc: t.feat4Desc, color: 'text-teal-600' },
  ];

  const sectors = [
    { icon: Building2, name: t.sec1Name, sub: t.sec1Sub },
    { icon: Landmark, name: t.sec2Name, sub: t.sec2Sub },
    { icon: ShoppingBasket, name: t.sec3Name, sub: t.sec3Sub },
    { icon: FileCheck2, name: t.sec4Name, sub: t.sec4Sub },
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
              <strong>{t.emergencyTitle}</strong> {t.emergencyBody}
            </div>
            <div className="mt-4 flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                onClick={onEnterApp}
                className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 text-white font-extrabold text-sm shadow-lg shadow-sky-500/25 hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {t.launchAppBtn}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                onClick={onOpenAdmin}
                className="hidden sm:inline-flex px-5 py-3.5 rounded-2xl glass-pill text-slate-800 font-bold text-sm hover:bg-white transition items-center justify-center gap-2 whitespace-nowrap"
              >
                <BellRing className="w-4 h-4 text-indigo-600 shrink-0" />
                {t.operatorConsoleBtn}
              </button>
            </div>
          </div>

          {/* Floating Live Token Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/80 border border-white shadow-xl shadow-sky-900/10 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                  {t.liveSmartToken}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {t.syntheticPreview}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    OPD-024
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tr('Apollo Hospitals Nashik', lang)} · {tr('Counter', lang)} 2
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">{t.estWait}</p>
                  <p className="text-lg font-extrabold text-sky-600">14–18m</p>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-semibold">{t.currentlyServing}: OPD-019</span>
                <span className="text-indigo-600 font-bold">5 {t.ahead}</span>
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
          {t.howItWorks}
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
              {t.footerDesc}
            </p>
          </div>

          {/* Industries Served */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2.5">
              {t.footerIndustries}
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
              <li>Staff-Approved Priority Routing</li>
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
              <li>Online-First Installable PWA</li>
              <li>Local Backup During Brief Drops</li>
              <li>Supabase Auth &amp; Role Access</li>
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
