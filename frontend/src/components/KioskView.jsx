import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { MonitorSmartphone, Printer, CheckCircle2, RotateCcw, ShieldAlert, Loader2 } from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

export default function KioskView() {
  const { centres, bookToken, t, lang } = useQueue();
  const [centreId, setCentreId] = useState(centres[0]?.id || '');
  const centre = centres.find((c) => c.id === centreId) || centres[0];

  const firstAvailableDeptId = (c) =>
    c?.departments?.find((d) => d.available !== false)?.id ||
    c?.departments?.[0]?.id ||
    '';

  const [departmentId, setDepartmentId] = useState(firstAvailableDeptId(centre));
  const [visitorName, setVisitorName] = useState('');
  const [priority, setPriority] = useState('standard');
  const [issuedToken, setIssuedToken] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    setDepartmentId(firstAvailableDeptId(centre));
  }, [centre?.id]);

  const selectedDept = centre?.departments?.find((d) => d.id === departmentId);
  const selectedUnavailable = selectedDept && selectedDept.available === false;
  const anyAvailable = centre?.departments?.some((d) => d.available !== false);

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!centre || selectedUnavailable || !anyAvailable || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const created = await bookToken({
        centreId: centre.id,
        departmentId,
        visitorName: visitorName.trim() || 'Walk-in Visitor',
        priority,
        isWalkIn: true,
      });
      if (created) {
        setIssuedToken(created);
        setVisitorName('');
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="glass-strong rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center">
            <MonitorSmartphone className="w-6 h-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{t.walkInKiosk}</h2>
            <p className="text-xs text-slate-500">
              {t.kioskSub}
            </p>
          </div>
        </div>

        {issuedToken ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 glass rounded-3xl p-5 text-center border-emerald-500/35"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {t.tokenIssued}
            </span>
            <h3 className="text-4xl font-extrabold text-slate-900 mt-1">
              {issuedToken.tokenNumber}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              {issuedToken.centreName} · Counter {issuedToken.counterId}
            </p>

            <div className="my-4 inline-block p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <QRCodeSVG value={issuedToken.tokenNumber} size={110} />
            </div>

            <p className="text-sm font-bold text-sky-700">
              Est. Wait: {issuedToken.estMinWait}–{issuedToken.estMaxWait} mins
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => window.print()}
                className="py-2.5 rounded-xl glass-pill text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 hover:bg-white transition"
              >
                <Printer className="w-4 h-4" />
                {t.printSlip}
              </button>
              <button
                onClick={() => setIssuedToken(null)}
                className="py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-sky-500 transition"
              >
                <RotateCcw className="w-4 h-4" />
                {t.nextVisitor}
              </button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleIssue} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                {t.serviceCentre}
              </label>
              <select
                value={centreId}
                onChange={(e) => setCentreId(e.target.value)}
                className="w-full glass-input rounded-xl px-3.5 py-3 text-sm font-semibold"
              >
                {centres.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tr(c.name, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                {t.selectService || 'Doctor / Service'}
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full glass-input rounded-xl px-3.5 py-3 text-sm font-semibold"
              >
                {(centre?.departments || []).map((d) => (
                  <option key={d.id} value={d.id}>
                    {tr(d.name, lang)} {d.available === false ? '(Unavailable)' : `(~${d.avgMins}m)`}
                  </option>
                ))}
              </select>
              {(selectedUnavailable || !anyAvailable) && (
                <div className="mt-2 rounded-xl bg-rose-500/12 border border-rose-500/35 px-3 py-2 text-[11px] text-rose-800 flex items-start gap-2 font-medium">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>
                    {!anyAvailable
                      ? 'All doctors / services at this centre are currently marked unavailable.'
                      : 'This doctor / service is currently unavailable. Please choose another available option.'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Visitor Name (or Phone)
              </label>
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Mohan Deshmukh"
                className="w-full glass-input rounded-xl px-3.5 py-3 text-sm"
              />
            </div>

            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-[11px] text-rose-800">
              <strong>{t.emergencyTitle}</strong> {t.emergencyBody}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                {t.category}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'standard', label: t.standard },
                  { id: 'elderly', label: t.elderly },
                  { id: 'pwd', label: t.pwd },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      priority === p.id
                        ? 'bg-teal-500/15 border-teal-500/50 text-teal-900'
                        : 'bg-white/60 border-slate-200/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={Boolean(selectedUnavailable || !anyAvailable || submitting)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-sky-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-teal-500/20 hover:brightness-110 disabled:opacity-65 disabled:cursor-not-allowed transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Token...
                </>
              ) : selectedUnavailable || !anyAvailable ? (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  Doctor / Service Unavailable
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {t.generateWalkIn}
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
