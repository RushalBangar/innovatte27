import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  CheckCircle2,
  UserX,
  QrCode,
  Sparkles,
  Users,
  AlertTriangle,
  Lock,
  Plus,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { predictWaitAndCounter } from '../data/mockData';

export default function AdminView() {
  const {
    centres,
    tokens,
    role,
    user,
    advanceCounter,
    toggleCounterStatus,
    addCounterToCentre,
    verifyTokenRemote,
    pushToast,
  } = useQueue();

  const isSuperAdmin = role === 'super_admin';
  const scopedCentreId = user?.assignedCentreId || centres[0].id;
  const [selectedCentreId, setSelectedCentreId] = useState(scopedCentreId);
  const [verifyInput, setVerifyInput] = useState('');
  const [newCounterName, setNewCounterName] = useState('');

  useEffect(() => {
    if (!isSuperAdmin) {
      setSelectedCentreId(scopedCentreId);
    }
  }, [isSuperAdmin, scopedCentreId]);

  const centre =
    centres.find((c) => c.id === (isSuperAdmin ? selectedCentreId : scopedCentreId)) ||
    centres[0];

  const centreTokens = tokens.filter(
    (tk) => tk.centreId === centre.id && tk.status === 'waiting'
  );
  const ai = predictWaitAndCounter(centre);

  const handleVerifyQR = async (e) => {
    e.preventDefault();
    const code = verifyInput.trim().toUpperCase();
    if (!code) return;
    const remoteFound = await verifyTokenRemote(code);
    const found =
      remoteFound && remoteFound.centreId === centre.id ? remoteFound : null;
    if (found) {
      pushToast(
        `Verified: ${found.tokenNumber}`,
        `${found.visitorName} (${found.priority}) — Counter ${found.counterId}`,
        'success'
      );
    } else {
      pushToast('Token Not Found', `No active token "${code}" for ${centre.name}`, 'warning');
    }
    setVerifyInput('');
  };

  const handleAddCounter = (e) => {
    e.preventDefault();
    if (!newCounterName.trim()) return;
    addCounterToCentre(centre.id, newCounterName);
    setNewCounterName('');
  };

  return (
    <div className="space-y-4">
      {/* Centre Scope Header & QR Verify */}
      <div className="glass rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              {isSuperAdmin ? 'Super Admin View · Any Centre' : 'Centre Admin · Scoped Access'}
            </span>
            {!isSuperAdmin && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 border border-indigo-500/25">
                <Lock className="w-2.5 h-2.5" />
                {centre.category.toUpperCase()} ONLY
              </span>
            )}
          </div>

          {isSuperAdmin ? (
            <select
              value={selectedCentreId}
              onChange={(e) => setSelectedCentreId(e.target.value)}
              className="w-full md:w-80 glass-input rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            >
              {centres.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          ) : (
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {centre.name}
              </h2>
              <p className="text-xs text-slate-500">
                {centre.address} · Admin: {user.name}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleVerifyQR} className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <QrCode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="Verify token (e.g. OPD-017)"
              className="w-full glass-input rounded-xl pl-9 pr-3 py-2.5 text-xs"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2.5 rounded-xl bg-sky-500/15 border border-sky-500/35 text-sky-700 text-xs font-bold hover:bg-sky-500/25 transition"
          >
            Verify
          </button>
        </form>
      </div>

      {/* AI Smart Counter Allocation Banner */}
      <div className="glass rounded-2xl p-3.5 border-sky-500/30 bg-sky-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-sky-600 shrink-0" />
          <p className="text-xs sm:text-sm text-slate-700">
            <strong className="text-slate-900">AI Recommendation:</strong> Route next visitor to{' '}
            <span className="text-sky-700 font-bold">{ai.recommendedCounter?.name}</span>{' '}
            (shortest predicted wait: {ai.minWait}–{ai.maxWait} mins).
          </p>
        </div>

        <form onSubmit={handleAddCounter} className="flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={newCounterName}
            onChange={(e) => setNewCounterName(e.target.value)}
            placeholder="New counter name..."
            className="glass-input rounded-xl px-3 py-1.5 text-xs w-40"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1 hover:bg-slate-800 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {centre.counters.map((cnt) => (
          <motion.div
            key={cnt.id}
            layout
            className="glass rounded-3xl p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-slate-900">{cnt.name}</h3>
                <button
                  onClick={() => toggleCounterStatus(centre.id, cnt.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border transition ${
                    cnt.status === 'open'
                      ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-700 border-amber-500/30'
                  }`}
                >
                  {cnt.status === 'open' ? (
                    <>
                      <Play className="w-3 h-3" /> Open
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" /> Paused
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">Serving</p>
                  <p className="text-2xl font-extrabold text-sky-600">{cnt.currentToken}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">Waiting</p>
                  <p className="text-lg font-bold text-slate-900">{cnt.queueCount}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => advanceCounter(centre.id, cnt.id, 'completed')}
                disabled={cnt.status !== 'open'}
                className="py-2 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 text-xs font-bold hover:bg-emerald-500/25 disabled:opacity-40 transition flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Call Next
              </button>
              <button
                onClick={() => advanceCounter(centre.id, cnt.id, 'no-show')}
                disabled={cnt.status !== 'open'}
                className="py-2 px-3 rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-700 text-xs font-bold hover:bg-rose-500/20 disabled:opacity-40 transition flex items-center justify-center gap-1.5"
              >
                <UserX className="w-3.5 h-3.5" />
                No-Show
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Queue List */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-600" />
            Waiting Queue ({centreTokens.length})
          </h3>
          <span className="text-[11px] text-slate-500">Sorted by arrival &amp; priority</span>
        </div>

        {centreTokens.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No waiting tokens in this centre right now.
          </p>
        ) : (
          <div className="space-y-2">
            {centreTokens.map((tk) => (
              <div
                key={tk.id}
                className="rounded-2xl bg-white/65 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-sky-600">
                      {tk.tokenNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {tk.visitorName}
                    </span>
                    {tk.priority !== 'standard' && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 border border-indigo-500/30">
                        {tk.priority}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {tk.department} · Counter {tk.counterId} · Booked {tk.bookedAt}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      tk.noShowRisk > 0.18
                        ? 'bg-amber-500/15 text-amber-700 border border-amber-500/30'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tk.noShowRisk > 0.18 && <AlertTriangle className="w-3 h-3" />}
                    {Math.round(tk.noShowRisk * 100)}% no-show risk
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
