import React, { useState, useMemo, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Clock,
  Users,
  Building2,
  Landmark,
  ShoppingBasket,
  FileCheck2,
  List,
  Map as MapIcon,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Scale,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { predictWaitAndCounter } from '../data/mockData';
import { tr } from '../data/translations';

const CentreMap = lazy(() => import('./CentreMap'));

const CATEGORY_ICONS = {
  hospital: Building2,
  bank: Landmark,
  ration: ShoppingBasket,
  govt: FileCheck2,
};

const SECTOR_THEMES = {
  hospital: {
    icon: 'from-sky-500/20 to-cyan-500/15 border-sky-500/25 text-sky-600',
    card: 'from-sky-50/85 via-white/80 to-cyan-50/70 border-sky-200/75',
  },
  bank: {
    icon: 'from-indigo-500/20 to-violet-500/15 border-indigo-500/25 text-indigo-600',
    card: 'from-indigo-50/85 via-white/80 to-violet-50/70 border-indigo-200/75',
  },
  ration: {
    icon: 'from-teal-500/20 to-emerald-500/15 border-teal-500/25 text-teal-600',
    card: 'from-teal-50/85 via-white/80 to-emerald-50/70 border-teal-200/75',
  },
  govt: {
    icon: 'from-amber-500/20 to-orange-500/15 border-amber-500/25 text-amber-600',
    card: 'from-amber-50/85 via-white/80 to-orange-50/70 border-amber-200/75',
  },
};

const CROWD_STYLES = {
  High: 'bg-rose-500/12 text-rose-700 border-rose-500/25',
  Medium: 'bg-amber-500/12 text-amber-700 border-amber-500/25',
  Low: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25',
};

export default function DiscoverView({
  onSelectCentre,
  selectedCategory = null,
  onCategoryChange = null,
}) {
  const { centres, t, lang } = useQueue();
  const unitMin = lang === 'en' ? 'm' : 'मि.';
  const unitKm = lang === 'en' ? 'km' : 'कि.मी.';
  const [search, setSearch] = useState('');
  const [localCategory, setLocalCategory] = useState('all');
  const category = selectedCategory ?? localCategory;
  const setCategory = (next) => {
    setLocalCategory(next);
    if (onCategoryChange) onCategoryChange(next);
  };
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map' | 'compare'

  const categories = [
    { id: 'all', label: t.all },
    { id: 'hospital', label: t.hospital },
    { id: 'bank', label: t.bank },
    { id: 'ration', label: t.ration },
    { id: 'govt', label: t.govt },
  ];

  const filtered = useMemo(() => {
    return centres.filter((c) => {
      if (c.active === false) return false;
      const matchesCat = category === 'all' || c.category === category;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.departments.some((d) => d.name.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [centres, category, search]);

  const emergencyCentres = useMemo(
    () => centres.filter((c) => c.crowdEmergency && c.active !== false),
    [centres]
  );

  const rankedByLoad = useMemo(() => {
    return [...filtered]
      .map((c) => {
        const ai = predictWaitAndCounter(c);
        const totalQueue = c.counters.reduce((s, cnt) => s + cnt.queueCount, 0);
        const openCounters = c.counters.filter((cnt) => cnt.status === 'open').length;
        const score = ai.midWait + c.distanceKm * 4 + (c.crowdEmergency ? 50 : 0);
        return { centre: c, ai, totalQueue, openCounters, score };
      })
      .sort((a, b) => a.score - b.score);
  }, [filtered]);

  return (
    <div className="space-y-4">
      {/* Crowd Emergency Mode Safety Banner */}
      {emergencyCentres.length > 0 && (
        <div className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-900">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong>Crowd Safety Alert:</strong>{' '}
            {emergencyCentres.map((c) => c.name).join(', ')} has paused normal lobby flow due
            to high crowding or a disruption. Please consider an alternate centre below.
          </div>
        </div>
      )}
      {/* Hero Glass Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-4 sm:p-5 relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600">
              <Sparkles className="w-3.5 h-3.5" />
              {t.aiTransparency}
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
              {t.skipLineTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t.skipLineSub}
            </p>
          </div>
          <div className="flex items-center gap-1 glass-pill rounded-xl p-1 self-start sm:self-center">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === 'list'
                  ? 'bg-sky-500/15 text-sky-700 border border-sky-500/35'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              {t.list || 'List'}
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === 'map'
                  ? 'bg-sky-500/15 text-sky-700 border border-sky-500/35'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              {t.map || 'Map'}
            </button>
            <button
              onClick={() => setViewMode('compare')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                viewMode === 'compare'
                  ? 'bg-sky-500/15 text-sky-700 border border-sky-500/35'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {t.compare || 'Compare'}
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full glass-input rounded-2xl pl-10 pr-4 py-3 text-sm"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                category === cat.id
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-sm'
                  : 'glass-pill text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Map, Compare (Nearby Load Finder), or List View */}
      {viewMode === 'map' ? (
        <Suspense
          fallback={
            <div className="glass rounded-3xl h-[380px] flex items-center justify-center text-xs font-semibold text-slate-500">
              Loading interactive map...
            </div>
          }
        >
          <CentreMap centres={filtered} onBook={onSelectCentre} />
        </Suspense>
      ) : viewMode === 'compare' ? (
        <div className="glass rounded-3xl p-4 sm:p-5 space-y-3">
          {category === 'all' ? (
            <div className="text-center py-6 space-y-3">
              <Scale className="w-7 h-7 text-sky-600 mx-auto" />
              <p className="text-sm font-extrabold text-slate-900">
                Select a single sector to compare branches fairly
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Comparing a Hospital against a Bank or Ration Store is not meaningful. Pick a sector below to rank its centres by wait time and distance.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {categories
                  .filter((cat) => cat.id !== 'all')
                  .map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className="px-4 py-2 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-800 text-xs font-bold hover:bg-sky-500/25 transition"
                    >
                      {cat.label}
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-sky-600" />
                  {t.compare} — {categories.find((cat) => cat.id === category)?.label}
                </h2>
                <span className="text-[11px] text-slate-500">{rankedByLoad.length}</span>
              </div>
              <div className="space-y-2">
                {rankedByLoad.map(({ centre, ai, totalQueue, openCounters }, idx) => (
                  <div
                    key={centre.id}
                    className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      idx === 0 && !centre.crowdEmergency
                        ? 'bg-emerald-50/80 border-emerald-300/70'
                        : 'bg-white/75 border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-500">#{idx + 1}</span>
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {tr(centre.name, lang)}
                        </span>
                        {idx === 0 && !centre.crowdEmergency && rankedByLoad.length > 1 && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700">
                            {t.bestOption}
                          </span>
                        )}
                        {centre.crowdEmergency && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700">
                            Crowd Alert
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {centre.distanceKm} {unitKm} · {totalQueue} {t.people} · {openCounters}/
                        {centre.counters.length} {t.open}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-extrabold text-sky-700">
                        {ai.minWait}–{ai.maxWait}{unitMin}
                      </span>
                      <button
                        onClick={() => onSelectCentre(centre)}
                        className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-500 transition"
                      >
                        {t.book}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((centre, idx) => {
            const Icon = CATEGORY_ICONS[centre.category] || Building2;
            const ai = predictWaitAndCounter(centre);
            const openCounters = centre.counters.filter((c) => c.status === 'open').length;
            const totalQueue = centre.counters.reduce((s, c) => s + c.queueCount, 0);

            const sectorTheme = SECTOR_THEMES[centre.category] || SECTOR_THEMES.hospital;
            return (
              <div
                key={centre.id}
                className={`glass glass-card-hover rounded-3xl p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-br ${sectorTheme.card}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${sectorTheme.icon}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-slate-900 truncate">
                          {tr(centre.name, lang)}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          {tr(centre.address, lang)} · {centre.distanceKm} {unitKm}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                        CROWD_STYLES[centre.crowdLevel] || CROWD_STYLES.Medium
                      }`}
                    >
                      {centre.crowdLevel === 'High'
                        ? t.crowdHigh
                        : centre.crowdLevel === 'Low'
                        ? t.crowdLow
                        : t.crowdMedium}
                    </span>
                  </div>

                  {/* Stats Row */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-2xl bg-white/60 border border-slate-200/80 p-2.5">
                      <p className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-sky-600" />
                        {t.estWait}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {ai.minWait}–{ai.maxWait}{unitMin}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/60 border border-slate-200/80 p-2.5">
                      <p className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Users className="w-3 h-3 text-indigo-600" />
                        {t.inQueue}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {totalQueue} {t.people}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/60 border border-slate-200/80 p-2.5">
                      <p className="text-[10px] text-slate-500">{t.counters}</p>
                      <p className="text-sm font-extrabold text-emerald-600 mt-0.5">
                        {openCounters}/{centre.counters.length} {t.open}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-600">
                    {t.bestCounter}: <strong className="text-sky-700">{ai.recommendedCounter?.id}</strong> ·{' '}
                    {ai.confidence}% {t.aiConf}
                  </span>
                  <button
                    onClick={() => onSelectCentre(centre)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm hover:brightness-110 active:scale-95 transition"
                  >
                    {t.bookToken}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
