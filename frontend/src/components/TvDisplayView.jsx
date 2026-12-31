import React, { useState, useEffect } from 'react';
import { Tv, Radio, AlertTriangle, Clock, Maximize2, Minimize2, Copy, Check, Lock } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

const TV_LABELS = {
  en: {
    waiting: 'waiting',
    paused: 'PAUSED',
    pausedSub: 'Counter temporarily paused',
    noTokens: 'No tokens waiting right now.',
    crowdAlert: 'Crowd Safety Alert Active — Please cooperate with reception staff.',
    connecting: 'CONNECTING',
    offline: 'OFFLINE',
    live: 'LIVE',
    fullscreen: 'Lobby Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    copyLink: 'Copy TV Link',
    copied: 'Copied!',
    locked: 'Locked Screen',
  },
  hi: {
    waiting: 'प्रतीक्षारत',
    paused: 'रुका है',
    pausedSub: 'काउंटर अस्थायी रूप से बंद है',
    noTokens: 'अभी कोई टोकन प्रतीक्षा में नहीं है।',
    crowdAlert: 'भीड़ सुरक्षा अलर्ट सक्रिय — कृपया रिसेप्शन स्टाफ का सहयोग करें।',
    connecting: 'जुड़ रहा है',
    offline: 'ऑफ़लाइन',
    live: 'लाइव',
    fullscreen: 'फुलस्क्रीन',
    exitFullscreen: 'बाहर निकलें',
    copyLink: 'TV लिंक कॉपी करें',
    copied: 'कॉपी हो गया!',
    locked: 'लॉक स्क्रीन',
  },
  mr: {
    waiting: 'प्रतीक्षेत',
    paused: 'थांबले आहे',
    pausedSub: 'काउंटर तात्पुरते बंद आहे',
    noTokens: 'सध्या कोणतेही टोकन प्रतीक्षेत नाही.',
    crowdAlert: 'गर्दी सुरक्षा अलर्ट सक्रिय — कृपया रिसेप्शन कर्मचाऱ्यांना सहकार्य करा.',
    connecting: 'जोडत आहे',
    offline: 'ऑफलाइन',
    live: 'लाइव्ह',
    fullscreen: 'फुलस्क्रीन',
    exitFullscreen: 'बाहेर पडा',
    copyLink: 'TV लिंक कॉपी करा',
    copied: 'कॉपी झाले!',
    locked: 'लॉक स्क्रीन',
  },
};

export default function TvDisplayView({
  lockedCentreId = null,
  selectedCentreIdProp = null,
  onSelectCentreId = null,
  isFullscreen = false,
  onToggleFullscreen = null,
}) {
  const { centres, tokens, connectionStatus, t, lang } = useQueue();
  const labels = TV_LABELS[lang] || TV_LABELS.en;
  const [localCentreId, setLocalCentreId] = useState(
    lockedCentreId || selectedCentreIdProp || centres[0]?.id || 'hosp-1'
  );
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  const activeCentreId = lockedCentreId || selectedCentreIdProp || localCentreId;

  useEffect(() => {
    const id = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const centre = centres.find((c) => c.id === activeCentreId) || centres[0];

  const handleCentreChange = (id) => {
    setLocalCentreId(id);
    if (onSelectCentreId) onSelectCentreId(id);
  };

  const handleCopyLink = async () => {
    const tvUrl = `${window.location.origin}/tv/${encodeURIComponent(centre.id)}?fullscreen=1&lang=${lang}`;
    try {
      await navigator.clipboard.writeText(tvUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };
  const nextWaiting = tokens
    .filter((tk) => tk.centreId === centre.id && tk.status === 'waiting')
    .slice(0, 6);

  const badgeText =
    connectionStatus === 'live'
      ? labels.live
      : connectionStatus === 'connecting'
      ? labels.connecting
      : labels.offline;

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
                    : connectionStatus === 'connecting'
                    ? 'bg-amber-500/15 text-amber-800 border-amber-500/30'
                    : 'bg-slate-200 text-slate-600 border-slate-300'
                }`}
              >
                <Radio
                  className={`w-2.5 h-2.5 ${
                    connectionStatus !== 'offline' ? 'animate-pulse' : ''
                  }`}
                />
                {badgeText}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {tr(centre.name, lang)} · {tr(centre.address, lang)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lockedCentreId || isFullscreen ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-900/5 border border-slate-300/70 text-slate-700">
              <Lock className="w-3 h-3" />
              {labels.locked}
            </span>
          ) : (
            <select
              value={activeCentreId}
              onChange={(e) => handleCentreChange(e.target.value)}
              className="glass-input rounded-xl px-3 py-2 text-xs font-semibold"
            >
              {centres.map((c) => (
                <option key={c.id} value={c.id}>
                  {tr(c.name, lang)}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={handleCopyLink}
            title={labels.copyLink}
            className="glass-pill rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-white inline-flex items-center gap-1 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? labels.copied : labels.copyLink}</span>
          </button>
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
              className="glass-pill rounded-xl px-2.5 py-2 text-xs font-bold text-sky-700 hover:bg-white inline-flex items-center gap-1 transition"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {isFullscreen ? labels.exitFullscreen : labels.fullscreen}
              </span>
            </button>
          )}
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
          {labels.crowdAlert}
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
                {cnt.status === 'open' ? cnt.currentToken : labels.paused}
              </p>
              <p className="text-xs font-semibold opacity-75">
                {cnt.status === 'open'
                  ? `${cnt.queueCount} ${labels.waiting}`
                  : labels.pausedSub}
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
          <p className="text-sm text-slate-500 py-4 text-center">{labels.noTokens}</p>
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
        <strong>{t.emergencyTitle}</strong> {t.emergencyBody}
      </div>
    </div>
  );
}
