import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Clock, ShieldAlert, CheckCircle2, UserCheck, Loader2 } from 'lucide-react';
import { predictWaitAndCounter } from '../data/mockData';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

export default function BookTokenModal({ centre, onClose, onBooked }) {
  const { t, lang, user, bookToken } = useQueue();
  const unitMin = lang === 'en' ? 'm' : 'मि.';
  const firstAvailableId = (c) =>
    c?.departments?.find((d) => d.available !== false)?.id ||
    c?.departments?.[0]?.id ||
    '';

  const [departmentId, setDepartmentId] = useState(firstAvailableId(centre));
  const [priority, setPriority] = useState('standard');
  const [visitorName, setVisitorName] = useState(user.name === 'Guest Citizen' ? '' : user.name);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedToken, setConfirmedToken] = useState(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (centre) {
      setDepartmentId(firstAvailableId(centre));
      setPriority('standard');
      setVisitorName(user.name && user.name !== 'Guest Citizen' ? user.name : '');
      setSubmitting(false);
      setConfirmedToken(null);
      submittingRef.current = false;
    }
  }, [centre?.id, user.name]);

  if (!centre) return null;

  const selectedDept = centre.departments.find((d) => d.id === departmentId);
  const selectedUnavailable = selectedDept && selectedDept.available === false;
  const anyAvailable = centre.departments.some((d) => d.available !== false);

  const ai = predictWaitAndCounter(centre, priority);

  const priorities = [
    { id: 'standard', label: t.standard },
    { id: 'elderly', label: t.elderly },
    { id: 'pwd', label: t.pwd },
  ];

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (selectedUnavailable || !anyAvailable || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const created = await bookToken({
        centreId: centre.id,
        departmentId,
        visitorName: visitorName.trim() || user.name,
        priority,
      });
      if (created) {
        setConfirmedToken(created);
        setTimeout(() => {
          onBooked?.(created);
          onClose();
        }, 700);
      } else {
        submittingRef.current = false;
        setSubmitting(false);
      }
    } catch {
      submittingRef.current = false;
      setSubmitting(false);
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
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{tr(centre.name, lang)}</h2>
              <p className="text-xs text-slate-500">{tr(centre.address, lang)}</p>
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
                {t.visitorName}
              </label>
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm"
                placeholder={t.enterFullName}
                required
              />
            </div>

            {/* Department */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                {t.selectService}
              </label>
              <div className="grid grid-cols-1 gap-2">
                {centre.departments.map((dept) => {
                  const isAvailable = dept.available !== false;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setDepartmentId(dept.id)}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm transition ${
                        !isAvailable
                          ? departmentId === dept.id
                            ? 'bg-rose-500/15 border-rose-500/50 text-rose-900'
                            : 'bg-rose-50/60 border-rose-200/80 text-slate-500'
                          : departmentId === dept.id
                          ? 'bg-sky-500/15 border-sky-500/50 text-slate-900'
                          : 'bg-white/60 border-slate-200/80 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <span className={`font-semibold leading-tight ${!isAvailable ? 'line-through decoration-rose-400' : ''}`}>
                        {tr(dept.name, lang)}
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {!isAvailable && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 border border-rose-500/30">
                            Unavailable
                          </span>
                        )}
                        <span className="text-xs text-slate-500">~{dept.avgMins}{unitMin}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {(selectedUnavailable || !anyAvailable) && (
                <div className="mt-2 rounded-xl bg-rose-500/12 border border-rose-500/35 px-3 py-2 text-[11px] text-rose-800 flex items-start gap-2 font-medium">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>
                    {!anyAvailable
                      ? 'All doctors / services at this centre are currently marked unavailable by the centre admin. Please check back later or choose another centre.'
                      : 'This doctor / service is currently unavailable (marked by the centre admin). Please select another available option to book a token.'}
                  </span>
                </div>
              )}
            </div>

            {/* Casualty / Emergency Safety Notice */}
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-[11px] text-rose-800 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>
                <strong>{t.emergencyTitle}</strong> {t.emergencyBody}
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
                    <span className="leading-tight">{p.label}</span>
                  </button>
                ))}
              </div>
              {priority !== 'standard' && (
                <p className="mt-2 text-[11px] text-amber-800 flex items-center gap-1.5 bg-amber-500/12 border border-amber-500/30 rounded-xl px-3 py-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
                  {t.priorityPendingNote}
                </p>
              )}
            </div>

            {/* AI Smart Counter Recommendation */}
            <div className="rounded-2xl p-3.5 border border-sky-500/25 bg-sky-500/10">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  {t.smartAllocation}
                </span>
                <span className="text-[11px] font-bold text-emerald-700">
                  {ai.confidence}% confidence
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-800 font-bold">
                  {tr(ai.recommendedCounter?.name, lang)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-900 font-extrabold">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  {ai.minWait}–{ai.maxWait} {unitMin}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={Boolean(selectedUnavailable || !anyAvailable || submitting || confirmedToken)}
              className={`w-full py-3.5 rounded-2xl text-white font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:cursor-not-allowed ${
                confirmedToken
                  ? 'bg-emerald-600 shadow-emerald-500/25'
                  : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 shadow-sky-500/25 hover:brightness-110 active:scale-[0.99] disabled:opacity-65'
              }`}
            >
              {confirmedToken ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Token {confirmedToken.tokenNumber} Confirmed!
                </>
              ) : submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Booking Token...
                </>
              ) : selectedUnavailable || !anyAvailable ? (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  Doctor / Service Unavailable
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {t.bookToken}
                </>
              )}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
