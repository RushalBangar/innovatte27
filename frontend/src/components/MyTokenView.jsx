import React, { useState } from 'react';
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
  Star,
  Volume2,
  Loader2,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

export default function MyTokenView({ onGoDiscover }) {
  const {
    activeUserToken,
    tokens,
    centres,
    user,
    connectionStatus,
    t,
    lang,
    cancelToken,
    advanceCounter,
    completeActiveUserToken,
    rateToken,
    smsLog,
    requestAlertsPermission,
  } = useQueue();

  const [alertsGranted, setAlertsGranted] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [busyAction, setBusyAction] = useState(null); // 'cancel' | 'complete' | 'advance'

  const runAction = async (key, fn) => {
    if (busyAction) return;
    setBusyAction(key);
    try {
      await fn();
    } finally {
      setBusyAction(null);
    }
  };

  const canAdvanceTurn =
    connectionStatus !== 'live' ||
    user?.authRole === 'admin' ||
    user?.authRole === 'super_admin';

  const handleEnableAlerts = async () => {
    const ok = await requestAlertsPermission();
    if (ok) setAlertsGranted(true);
  };

  const historyTokens = tokens
    .filter((tk) => tk.status === 'completed' || tk.status === 'cancelled')
    .slice(-4)
    .reverse();

  const centre = activeUserToken
    ? centres.find((c) => c.id === activeUserToken.centreId)
    : null;
  const counter = centre?.counters.find((cnt) => cnt.id === activeUserToken?.counterId);
  const ahead = activeUserToken?.peopleAhead ?? 3;
  const isTurnSoon = ahead <= 2 || activeUserToken?.status === 'serving';
  const progressPct =
    activeUserToken?.status === 'serving' ? 100 : Math.max(15, 100 - ahead * 12);

  return (
    <div className="max-w-md mx-auto space-y-4">
      {!activeUserToken ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-3xl p-8 text-center"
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
      ) : (
        <>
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

          {/* Digital Token Pass (Boarding-Pass Style) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14 }}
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
              <p className="text-sm font-bold text-slate-900">{tr(activeUserToken.centreName, lang)}</p>
              <p className="text-xs text-slate-500">
                {tr(activeUserToken.department, lang)} · {tr(counter?.name || activeUserToken.counterId, lang)}
              </p>
            </div>

            {/* Perforated Ticket Divider with Notches */}
            <div className="relative my-5 flex items-center">
              <div className="w-5 h-5 rounded-full bg-[#eef6ff] border border-slate-200/80 -ml-7 shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-slate-300/80 mx-2" />
              <div className="w-5 h-5 rounded-full bg-[#eef6ff] border border-slate-200/80 -mr-7 shrink-0" />
            </div>

            {/* Queue-Position Check-In Status (never moves with predicted time) */}
            {!activeUserToken.checkedIn && activeUserToken.status === 'waiting' && (
              <div className="mt-4 rounded-2xl bg-amber-500/12 border border-amber-500/30 p-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-900">
                  {t.checkInNotice}
                </span>
              </div>
            )}

            {activeUserToken.status === 'serving' && (
              <div className="mt-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-xs font-bold text-emerald-900">
                Now Serving — If missed, the counter calls the next patient right away and you are re-queued 3 spots later.
              </div>
            )}

            {/* Live Progress Bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-semibold">{t.queueProgress}</span>
                <span className="text-sky-600 font-bold">
                  {activeUserToken.status === 'serving' ? t.nowServing : `${ahead} ${t.ahead}`}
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
                  {counter?.currentToken || '-'}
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

            {/* Prediction Interval & Turn Alert Toggle */}
            <div className="mt-3 rounded-2xl bg-sky-500/10 border border-sky-500/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-sky-800 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                {activeUserToken.intervalCoveragePct || 80}% conformal range (synthetic demo)
              </span>
              <button
                onClick={handleEnableAlerts}
                className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:underline shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {alertsGranted ? t.alertsEnabled : t.enableAlerts}
              </button>
            </div>
            {activeUserToken.priority !== 'standard' && (
              <p className="mt-2 text-[11px] text-indigo-800 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-1.5 font-semibold">
                Priority ({activeUserToken.priority}):{' '}
                {activeUserToken.priorityStatus === 'approved'
                  ? 'Approved by staff'
                  : 'Pending staff verification at reception'}
              </p>
            )}

            {/* Actions */}
            <div className={`mt-5 grid gap-2.5 ${activeUserToken.status === 'serving' || canAdvanceTurn ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {activeUserToken.status === 'serving' ? (
                <button
                  disabled={Boolean(busyAction)}
                  onClick={() => runAction('complete', () => completeActiveUserToken(activeUserToken.id))}
                  className="py-2.5 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-800 hover:bg-emerald-500/25 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
                >
                  {busyAction === 'complete' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  {busyAction === 'complete' ? 'Updating...' : t.markComplete}
                </button>
              ) : canAdvanceTurn ? (
                <button
                  disabled={Boolean(busyAction)}
                  onClick={() =>
                    runAction('advance', () =>
                      advanceCounter(activeUserToken.centreId, activeUserToken.counterId, 'completed')
                    )
                  }
                  className="py-2.5 px-3 rounded-xl glass-pill text-xs font-bold text-sky-700 hover:bg-sky-500/15 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
                  title="Advance queue (operator / offline preview)"
                >
                  {busyAction === 'advance' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FastForward className="w-3.5 h-3.5" />
                  )}
                  {busyAction === 'advance' ? 'Calling...' : t.advanceTurn}
                </button>
              ) : null}
              <button
                disabled={Boolean(busyAction)}
                onClick={() => runAction('cancel', () => cancelToken(activeUserToken.id))}
                className="py-2.5 px-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-700 hover:bg-rose-500/20 disabled:opacity-60 transition flex items-center justify-center gap-1.5"
              >
                {busyAction === 'cancel' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {busyAction === 'cancel' ? 'Cancelling...' : t.cancelToken}
              </button>
            </div>
          </motion.div>

          {/* Test-Mode SMS Channel Log */}
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t.smsChannelTitle}
              </p>
              <span className="text-[10px] font-semibold text-amber-700 bg-amber-500/12 px-2 py-0.5 rounded-full">
                {t.dltRequired}
              </span>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {smsLog.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="text-[11px] bg-white/65 border border-slate-200/60 rounded-xl p-2.5 text-slate-700"
                >
                  <span className="text-slate-500 font-semibold">{item.time} · </span>
                  {item.message}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Token History & Rating */}
      {historyTokens.length > 0 && (
        <div className="glass rounded-3xl p-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2.5">
            {t.recentTokens}
          </h3>
          <div className="space-y-2">
            {historyTokens.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white/65 border border-slate-200/80 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs text-slate-900">
                      {item.tokenNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        item.status === 'completed'
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {tr(item.centreName, lang)}
                  </p>
                </div>

                {item.status === 'completed' && (
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => rateToken(item.id, star)}
                        className="p-0.5"
                        title={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            (item.rating || 0) >= star
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
