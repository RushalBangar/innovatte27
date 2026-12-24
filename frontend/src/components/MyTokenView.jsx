import React from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  Ticket,
  Clock,
  Sparkles,
  BellRing,
  XCircle,
  ArrowRight,
  FastForward,
  CheckCircle2,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function MyTokenView({ onGoDiscover }) {
  const { activeUserToken, centres, t, cancelToken, advanceCounter, smsLog } = useQueue();

  if (!activeUserToken) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl p-8 text-center max-w-md mx-auto mt-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center mx-auto">
          <Ticket className="w-8 h-8 text-sky-600" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900 mt-4">{t.noActiveToken}</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
          {t.noActiveTokenSub}
        </p>
        <button
          onClick={onGoDiscover}
          className="mt-5 px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm hover:brightness-110 transition"
        >
          {t.discover}
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  const centre = centres.find((c) => c.id === activeUserToken.centreId);
  const counter = centre?.counters.find((cnt) => cnt.id === activeUserToken.counterId);
  const ahead = activeUserToken.peopleAhead ?? 3;
  const isTurnSoon = ahead <= 2 || activeUserToken.status === 'serving';
  const progressPct = activeUserToken.status === 'serving' ? 100 : Math.max(15, 100 - ahead * 12);

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Turn Approaching Alert */}
      {isTurnSoon && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-3.5 border-emerald-500/40 bg-emerald-500/15 flex items-center gap-3"
        >
          <BellRing className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
          <p className="text-xs font-bold text-emerald-900">
            {activeUserToken.status === 'serving'
              ? `It's your turn! Proceed to ${counter?.name || activeUserToken.counterId}.`
              : t.turnApproaching}
          </p>
        </motion.div>
      )}

      {/* Digital Token Pass */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-5 sm:p-6 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              {t.yourToken}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              {activeUserToken.tokenNumber}
            </h2>
          </div>
          <div className="p-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <QRCodeSVG
              value={JSON.stringify({
                token: activeUserToken.tokenNumber,
                centre: activeUserToken.centreId,
                counter: activeUserToken.counterId,
              })}
              size={68}
            />
          </div>
        </div>

        <div className="mt-3">
          <p className="text-sm font-bold text-slate-900">{activeUserToken.centreName}</p>
          <p className="text-xs text-slate-500">
            {activeUserToken.department} · {counter?.name || activeUserToken.counterId}
          </p>
        </div>

        {/* Live Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-600 font-semibold">Queue Progress</span>
            <span className="text-sky-600 font-bold">
              {activeUserToken.status === 'serving' ? 'Now Serving!' : `${ahead} ahead`}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500"
            />
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/65 border border-slate-200/80 p-3">
            <p className="text-[11px] text-slate-500">{t.currentlyServing}</p>
            <p className="text-lg font-extrabold text-emerald-600 mt-0.5">
              {counter?.currentToken || 'OPD-015'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/65 border border-slate-200/80 p-3">
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-sky-600" />
              {t.estWait}
            </p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">
              {activeUserToken.status === 'serving'
                ? '0 min'
                : `${activeUserToken.estMinWait}–${activeUserToken.estMaxWait}m`}
            </p>
          </div>
        </div>

        {/* AI Confidence Strip */}
        <div className="mt-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-sky-800 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            {t.confidence}: {activeUserToken.confidence || 91}%
          </span>
          <span className="text-slate-600 font-semibold capitalize">
            Priority: {activeUserToken.priority}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            onClick={() =>
              advanceCounter(activeUserToken.centreId, activeUserToken.counterId, 'completed')
            }
            className="py-2.5 px-3 rounded-xl glass-pill text-xs font-bold text-sky-700 hover:bg-sky-500/15 transition flex items-center justify-center gap-1.5"
            title="Demo: simulate counter completing 1 visitor"
          >
            <FastForward className="w-3.5 h-3.5" />
            Simulate Turn
          </button>
          <button
            onClick={() => cancelToken(activeUserToken.id)}
            className="py-2.5 px-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-700 hover:bg-rose-500/20 transition flex items-center justify-center gap-1.5"
          >
            <XCircle className="w-3.5 h-3.5" />
            {t.cancelToken}
          </button>
        </div>
      </motion.div>

      {/* Simulated SMS / Notification Log */}
      <div className="glass rounded-2xl p-4">
        <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Notification &amp; SMS Log
        </p>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {smsLog.slice(0, 3).map((item) => (
            <div key={item.id} className="text-[11px] bg-white/65 border border-slate-200/60 rounded-xl p-2.5 text-slate-700">
              <span className="text-slate-500 font-semibold">{item.time} · </span>
              {item.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
