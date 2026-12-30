import React, { useState, useEffect } from 'react';
import { Tv, Radio, AlertTriangle, Clock } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

export default function TvDisplayView() {
  const { centres, tokens, connectionStatus, t, lang } = useQueue();
  const [selectedCentreId, setSelectedCentreId] = useState(centres[0]?.id || 'hosp-1');
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const id = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const centre = centres.find((c) => c.id === selectedCentreId) || centres[0];
  const nextWaiting = tokens
    .filter((tk) => tk.centreId === centre.id && tk.status === 'waiting')
    .slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Lobby Display Header */}
      <div className="glass-strong rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-900 to-sky-700 flex items-center justify-center text-white shadow-md">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {t.tvDisplay || 'Waiting-Hall Display'}
              </h1>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  connectionStatus === 'live'
                    ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                    : 'bg-slate-200 text-slate-600 border-slate-300'
                }`}
              >
                <Radio className={`w-2.5 h-2.5 ${connectionStatus === 'live' ? 'animate-pulse' : ''}`} />
                {connectionStatus === 'live' ? 'LIVE' : 'LOCAL'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {tr(centre.name, lang)} · {tr(centre.address, lang)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCentreId}
            onChange={(e) => setSelectedCentreId(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-xs font-semibold"
          >
            {centres.map((c) => (
              <option key={c.id} value={c.id}>
                {tr(c.name, lang)}
              </option>
            ))}
          </select>
          <div className="glass-pill rounded-xl px-3 py-2 font-mono text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-sky-600" />
            {clock}
          </div>
        </div>
      </div>

      {/* Crowd Alert Banner if Active */}
      {centre.crowdEmergency && (
        <div className="rounded-2xl bg-rose-600 text-white px-5 py-3 flex items-center gap-3 font-bold text-sm shadow-md">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          Crowd Safety Alert Active — Please cooperate with reception staff.
        </div>
      )}

      {/* Now Serving — Giant Counter Cards */}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-sky-700 mb-2.5">
          {t.currentlyServing}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {centre.counters.map((cnt) => (
            <div
              key={cnt.id}
              className={`rounded-3xl p-6 text-center border-2 shadow-lg transition ${
                cnt.status === 'open'
                  ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white border-sky-400/50'
                  : 'glass text-slate-500 border-slate-200'
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">
                {tr(cnt.name, lang)}
              </p>
              <p className="text-5xl sm:text-6xl font-extrabold tracking-tight my-3 font-mono">
                {cnt.status === 'open' ? cnt.currentToken : 'PAUSED'}
              </p>
              <p className="text-xs font-semibold opacity-75">
                {cnt.status === 'open'
                  ? `${cnt.queueCount} waiting`
                  : 'Counter temporarily paused'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Next Up Tokens */}
      <div className="glass-strong rounded-3xl p-5">
        <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-700 mb-3">
          {t.nextUpLabel || 'Next Up in Queue'}
        </p>
        {nextWaiting.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">No tokens waiting right now.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {nextWaiting.map((tk) => (
              <div
                key={tk.id}
                className="rounded-2xl bg-white/85 border border-slate-200 p-3.5 text-center"
              >
                <p className="text-xl font-extrabold text-slate-900 font-mono">
                  {tk.tokenNumber}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{tk.counterId}</p>
                {tk.priority !== 'standard' && tk.priorityStatus === 'approved' && (
                  <span className="inline-block mt-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                    {tk.priority}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Emergency Notice */}
      <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-900 text-center font-semibold">
        Medical emergency? Do not wait for a token — go straight to <strong>Casualty / ER</strong> or call <strong>108 / 112</strong>.
      </div>
    </div>
  );
}
