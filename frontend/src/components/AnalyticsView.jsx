import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  BrainCircuit,
  TrendingUp,
  Clock,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Zap,
  RotateCcw,
  ArrowRightLeft,
} from 'lucide-react';
import { PEAK_HOUR_FORECAST, AI_METRICS } from '../data/mockData';
import { useQueue } from '../context/QueueContext';

export default function AnalyticsView() {
  const { centres, tokens, analytics } = useQueue();
  const [simSurgeActive, setSimSurgeActive] = useState(false);
  const forecast = analytics?.peakHourForecast || PEAK_HOUR_FORECAST;

  // Apply purely local Demo Simulation surge when toggled (never mutates live DB)
  const displayCentres = useMemo(() => {
    if (!simSurgeActive || !centres.length) return centres;
    return centres.map((c, idx) => {
      if (idx !== 0) return c;
      return {
        ...c,
        crowdEmergency: true,
        counters: c.counters.map((cnt, cIdx) =>
          cIdx === 0
            ? { ...cnt, status: 'open', queueCount: cnt.queueCount + 12 }
            : cnt
        ),
      };
    });
  }, [centres, simSurgeActive]);

  // Rule-based live disruption & anomaly detection
  const anomalies = [];
  for (const c of displayCentres) {
    const openCnt = c.counters.filter((cnt) => cnt.status === 'open').length;
    const totalQ = c.counters.reduce((s, cnt) => s + cnt.queueCount, 0);
    const avgQ = c.counters.length ? totalQ / c.counters.length : 0;

    if (c.crowdEmergency) {
      anomalies.push({
        id: `${c.id}-emerg`,
        centre: c.name,
        type: simSurgeActive ? 'Crowd Emergency Active (Demo Simulation)' : 'Crowd Emergency Active',
        severity: 'high',
        detail: 'Safety alert active; incoming visitors are routed to the least-loaded counter or alternate branch.',
      });
    }
    if (openCnt <= 1 && totalQ >= 6) {
      anomalies.push({
        id: `${c.id}-bottleneck`,
        centre: c.name,
        type: 'Bottleneck Detected',
        severity: 'medium',
        detail: `${totalQ} waiting with only ${openCnt} open counter. Consider opening a paused counter.`,
      });
    }
    const overloaded = c.counters.find(
      (cnt) => cnt.status === 'open' && cnt.queueCount >= Math.max(7, avgQ * 1.6)
    );
    if (overloaded) {
      const targetCnt = [...c.counters]
        .filter((cnt) => cnt.status === 'open' && cnt.id !== overloaded.id)
        .sort((a, b) => a.queueCount - b.queueCount)[0];
      anomalies.push({
        id: `${c.id}-surge-${overloaded.id}`,
        centre: c.name,
        type: 'Counter Load Surge',
        severity: 'medium',
        detail: targetCnt
          ? `${overloaded.name} hit ${overloaded.queueCount} waiting (branch avg ${avgQ.toFixed(1)}). Redistributing new tokens to ${targetCnt.name} (${targetCnt.queueCount} waiting).`
          : `${overloaded.name} has ${overloaded.queueCount} waiting (above branch average of ${avgQ.toFixed(1)}).`,
      });
    }
    const cTokens = tokens.filter((tk) => tk.centreId === c.id);
    const missed = cTokens.filter((tk) => tk.status === 'no-show' || tk.status === 'missed').length;
    if (cTokens.length >= 3 && missed / cTokens.length >= 0.25) {
      anomalies.push({
        id: `${c.id}-noshow`,
        centre: c.name,
        type: 'Elevated Missed-Turn Rate',
        severity: 'medium',
        detail: `${missed}/${cTokens.length} tokens missed their call. Verify SMS/check-in reminders.`,
      });
    }
  }

  const conformalCoverage = analytics?.modelAccuracy || '80.0%';
  const conformalMae = analytics?.avgErrorMins || AI_METRICS.avgErrorMins;
  const kpis = [
    { label: 'Conformal 80% Coverage', value: conformalCoverage, icon: BrainCircuit, color: 'text-sky-600' },
    { label: 'Synthetic Demo MAE', value: conformalMae, icon: Clock, color: 'text-emerald-600' },
    { label: 'High Risk Flagged', value: analytics?.noShowsPrevented ?? AI_METRICS.noShowsPrevented, icon: ShieldCheck, color: 'text-indigo-600' },
    { label: 'Formula Baseline Demo', value: 'Pending Pilot', icon: TrendingUp, color: 'text-amber-600' },
  ];

  return (
    <div className="space-y-4">
      {/* Honest Synthetic Data Notice */}
      <div className="glass rounded-2xl p-3.5 border-amber-500/30 bg-amber-500/10 text-xs text-amber-900 leading-relaxed">
        <strong>Synthetic Data Notice:</strong> Charts and error metrics below are a{' '}
        <strong>method demonstration on synthetic data</strong>, not real-world clinical accuracy.
        Comparing ML vs. the simple formula (<code>people × avg_time ÷ counters</code>) only counts
        after a real clinic pilot.
      </div>
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass rounded-3xl p-4"
            >
              <Icon className={`w-5 h-5 ${item.color}`} />
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{item.value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Why ML? Baseline Formula vs Conformal RF */}
      <div className="glass-strong rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              Method Comparison · Synthetic Demo
            </span>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Why ML instead of <code>people × avg_time ÷ open_counters</code>?
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 border border-amber-500/30">
            Real claim awaits 1-week pilot
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-100/80 border border-slate-200 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">Naive Formula Baseline</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                Point Estimate Only
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Multiplies queue length × average service time ÷ open counters. Gives <strong>no wait range</strong> and breaks down during:
            </p>
            <ul className="text-[11px] text-slate-600 space-y-0.5 list-disc list-inside">
              <li>Verified Elderly/PwD priority insertions</li>
              <li>Lunch-hour surges &amp; paused counters</li>
              <li>Shift-to-shift service time drift</li>
            </ul>
            <p className="text-[11px] font-bold text-slate-500 pt-1">
              Interval coverage: Not provided (0%)
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-teal-500/10 border border-sky-500/30 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-sky-900">QueueLess Conformal RF</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/30">
                80% Wait Interval
              </span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">
              Uses 60/20/20 split conformal calibration on <code>RandomForestRegressor</code> to report an honest <strong>min–max wait range</strong>.
            </p>
            <ul className="text-[11px] text-slate-700 space-y-0.5 list-disc list-inside">
              <li>Learns hour-of-day &amp; day-of-week patterns</li>
              <li>Outputs calibrated range instead of false exact minutes</li>
              <li>Synthetic MAE: <strong>{conformalMae}</strong> · Empirical coverage: <strong>{conformalCoverage}</strong></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Peak Hour Crowd Forecast Chart */}
      <div className="glass-strong rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600">
              <Sparkles className="w-3.5 h-3.5" />
              Scikit-Learn Crowd Forecasting
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Peak-Hour Demand by Sector
            </h3>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-600 font-semibold">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Hospital
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Ration
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Bank
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="hospGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="rationGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
              <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.94)',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                  borderRadius: '14px',
                  fontSize: '12px',
                  color: '#0f172a',
                  boxShadow: '0 8px 24px rgba(15,23,42,0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="hospital"
                stroke="#0284c7"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#hospGrad)"
              />
              <Area
                type="monotone"
                dataKey="ration"
                stroke="#0d9488"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#rationGrad)"
              />
              <Area
                type="monotone"
                dataKey="bank"
                stroke="#4f46e5"
                strokeWidth={2}
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Anomaly & Service Disruption Detection */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Anomaly Detection — Service Disruptions ({anomalies.length})
            </h3>
            {simSurgeActive && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 border border-rose-500/30">
                Demo Simulation
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSimSurgeActive((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 transition ${
              simSurgeActive
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-amber-500/15 border border-amber-500/35 text-amber-900 hover:bg-amber-500/25'
            }`}
          >
            {simSurgeActive ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Simulation
              </>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5" />
                Demo Simulation: Counter Surge
              </>
            )}
          </button>
        </div>

        {simSurgeActive && displayCentres[0] && (
          <div className="mb-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 p-3 flex items-start gap-2.5 text-xs text-sky-900">
            <ArrowRightLeft className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Local Preview — Crowd Emergency Redistribution Active</p>
              <p className="text-[11px] text-sky-800 mt-0.5">
                Added <strong>+12 simulated visitors</strong> to {displayCentres[0].name} ({displayCentres[0].counters[0]?.name}). No live database rows were modified.
              </p>
            </div>
          </div>
        )}

        {anomalies.length === 0 ? (
          <p className="text-xs text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3">
            No bottlenecks or disruptions detected right now. Try <strong>Demo Simulation: Counter Surge</strong> above to preview live alerting.
          </p>
        ) : (
          <div className="space-y-2">
            {anomalies.map((a) => (
              <div
                key={a.id}
                className={`rounded-2xl border p-3 ${
                  a.severity === 'high'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-900'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold">{a.type}</span>
                  <span className="text-[10px] font-bold uppercase opacity-80">{a.centre}</span>
                </div>
                <p className="text-[11px] mt-0.5 opacity-90">{a.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Counter Efficiency Summary */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <h3 className="font-bold text-sm text-slate-900 mb-3">
          Live Counter Load &amp; Allocation Status
        </h3>
        <div className="space-y-2.5">
          {displayCentres.map((c) => {
            const totalQ = c.counters.reduce((s, cnt) => s + cnt.queueCount, 0);
            const openCnt = c.counters.filter((cnt) => cnt.status === 'open').length;
            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition ${
                  c.crowdEmergency
                    ? 'bg-rose-50/80 border-rose-300'
                    : 'bg-white/65 border-slate-200/80'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{c.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {openCnt}/{c.counters.length} counters active · Avg {c.avgServiceMins}m/visitor
                  </p>
                </div>
                <span className={`text-xs font-extrabold shrink-0 ${c.crowdEmergency ? 'text-rose-700' : 'text-sky-700'}`}>
                  {totalQ} in queue
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
