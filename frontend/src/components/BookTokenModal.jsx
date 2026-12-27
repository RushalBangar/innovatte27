import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Clock, ShieldAlert, CheckCircle2, UserCheck } from 'lucide-react';
import { predictWaitAndCounter } from '../data/mockData';
import { useQueue } from '../context/QueueContext';

export default function BookTokenModal({ centre, onClose, onBooked }) {
  const { t, user, bookToken } = useQueue();
  const [departmentId, setDepartmentId] = useState(centre?.departments[0]?.id || '');
  const [priority, setPriority] = useState('standard');
  const [visitorName, setVisitorName] = useState(user.name === 'Guest Citizen' ? '' : user.name);

  useEffect(() => {
    if (centre) {
      setDepartmentId(centre.departments[0]?.id || '');
      setPriority('standard');
      setVisitorName(user.name && user.name !== 'Guest Citizen' ? user.name : '');
    }
  }, [centre?.id, user.name]);

  if (!centre) return null;

  const ai = predictWaitAndCounter(centre, priority);

  const priorities = [
    { id: 'standard', label: t.standard },
    { id: 'elderly', label: t.elderly },
    { id: 'pwd', label: t.pwd },
  ];

  const handleConfirm = async (e) => {
    e.preventDefault();
    const created = await bookToken({
      centreId: centre.id,
      departmentId,
      visitorName: visitorName.trim() || user.name,
      priority,
    });
    if (created) {
      onBooked?.(created);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 60, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.97 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:max-w-md glass-strong rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                {centre.category}
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{centre.name}</h2>
              <p className="text-xs text-slate-500">{centre.address}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl glass-pill text-slate-500 hover:text-slate-900 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleConfirm} className="mt-5 space-y-4">
            {/* Visitor Name */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Visitor Name
              </label>
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm"
                placeholder="Enter full name"
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Select Service / Department
              </label>
              <div className="grid grid-cols-1 gap-2">
                {centre.departments.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setDepartmentId(dept.id)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-sm transition ${
                      departmentId === dept.id
                        ? 'bg-sky-500/15 border-sky-500/50 text-slate-900'
                        : 'bg-white/60 border-slate-200/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="font-semibold">{dept.name}</span>
                    <span className="text-xs text-slate-500">~{dept.avgMins}m/person</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Casualty / Emergency Safety Notice */}
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-[11px] text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>
                <strong>Medical emergency?</strong> Do not book a token. Go straight to{' '}
                <strong>Casualty / ER</strong> or call <strong>108 / 112</strong>.
              </span>
            </div>

            {/* Priority */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                {t.priorityCategory}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {priorities.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition text-left flex items-center gap-1.5 ${
                      priority === p.id
                        ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-900'
                        : 'bg-white/60 border-slate-200/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5 shrink-0 text-indigo-600" />
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>
              {priority !== 'standard' && (
                <p className="mt-2 text-[11px] text-amber-800 flex items-center gap-1.5 bg-amber-500/12 border border-amber-500/30 rounded-xl px-3 py-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
                  Priority requests are marked <strong>Pending</strong> until reception staff approve them on-site.
                </p>
              )}
            </div>

            {/* AI Smart Counter Recommendation */}
            <div className="rounded-2xl p-3.5 border border-sky-500/25 bg-sky-500/10">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Smart Counter Allocation
                </span>
                <span className="text-[11px] font-bold text-emerald-700">
                  {ai.confidence}% confidence
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-800 font-bold">
                  {ai.recommendedCounter?.name}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-900 font-extrabold">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  {ai.minWait}–{ai.maxWait} mins
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 text-white font-extrabold text-sm shadow-md shadow-sky-500/25 hover:brightness-110 active:scale-[0.99] transition flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t.bookToken}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
