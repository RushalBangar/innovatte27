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
  Layers,
  Pencil,
  Trash2,
  Save,
  X,
  Tv,
  Copy,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { predictWaitAndCounter } from '../data/mockData';

export default function AdminView() {
  const {
    centres,
    tokens,
    role,
    user,
    advanceCounter,
    toggleCounterStatus,
    checkInToken,
    approvePriority,
    requeueMissedToken,
    addCounterToCentre,
    deleteCounterFromCentre,
    addDepartmentToCentre,
    updateDepartmentInCentre,
    deleteDepartmentFromCentre,
    updateServiceCentre,
    verifyTokenRemote,
    pushToast,
    lang,
  } = useQueue();

  const isSuperAdmin = isSupabaseConfigured
    ? user?.authRole === 'super_admin'
    : role === 'super_admin';
  const scopedCentreId = user?.assignedCentreId || (isSuperAdmin ? centres[0]?.id : null);
  const [selectedCentreId, setSelectedCentreId] = useState(scopedCentreId || centres[0]?.id);
  const [verifyInput, setVerifyInput] = useState('');
  const [newCounterName, setNewCounterName] = useState('');

  // Service / Department management state
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptPrefix, setNewDeptPrefix] = useState('');
  const [newDeptMins, setNewDeptMins] = useState(5);
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [editDeptForm, setEditDeptForm] = useState({ name: '', avgMins: 5 });

  useEffect(() => {
    if (!isSuperAdmin && scopedCentreId) {
      setSelectedCentreId(scopedCentreId);
    }
  }, [isSuperAdmin, scopedCentreId]);

  const centre = isSuperAdmin
    ? centres.find((c) => c.id === selectedCentreId) || centres[0]
    : centres.find((c) => c.id === scopedCentreId) || null;

  if (!centre) {
    return (
      <div className="glass-strong rounded-3xl p-8 text-center max-w-md mx-auto mt-8">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6 text-amber-600" />
        </div>
        <h2 className="text-base font-extrabold text-slate-900 mt-3">No Centre Assigned</h2>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          Your admin account (<strong>{user?.email}</strong>) does not have a valid{' '}
          <code>assigned_centre_id</code> set in Supabase <code>app_metadata</code>. Contact the
          Super Admin to assign your centre.
        </p>
      </div>
    );
  }

  const centreTokens = tokens.filter(
    (tk) => tk.centreId === centre.id && tk.status === 'waiting'
  );
  const missedTokens = tokens.filter(
    (tk) => tk.centreId === centre.id && (tk.status === 'no-show' || tk.status === 'missed')
  );
  const walkInQuota = centre.walkInQuotaPct ?? 70;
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

  const handleAddService = (e) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    addDepartmentToCentre(centre.id, {
      name: newDeptName,
      prefix: newDeptPrefix,
      avgMins: newDeptMins,
    });
    setNewDeptName('');
    setNewDeptPrefix('');
    setNewDeptMins(5);
  };

  const startEditDept = (dept) => {
    setEditingDeptId(dept.id);
    setEditDeptForm({ name: dept.name, avgMins: dept.avgMins });
  };

  const saveEditDept = (deptId) => {
    if (!editDeptForm.name.trim()) return;
    updateDepartmentInCentre(centre.id, deptId, {
      name: editDeptForm.name.trim(),
      avgMins: Number(editDeptForm.avgMins) || 5,
    });
    setEditingDeptId(null);
  };

  return (
    <div className="space-y-4">
      {/* Centre Scope Header & QR Verify */}
      <div className="glass rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              {isSuperAdmin ? 'Super Admin View · Any Platform' : 'Platform Admin · Scoped Access'}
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
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {centre.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {centre.address} · Admin: {user.name}
                </p>
              </div>
              <select
                value={centre.crowdLevel}
                onChange={(e) =>
                  updateServiceCentre(centre.id, { crowdLevel: e.target.value })
                }
                className="glass-input rounded-xl px-2.5 py-1.5 text-xs font-bold"
                title="Update live crowd status"
              >
                <option value="Low">Low Crowd</option>
                <option value="Medium">Medium Crowd</option>
                <option value="High">High Crowd</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/tv/${encodeURIComponent(centre.id)}?fullscreen=1&lang=${lang || 'en'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-800 transition shrink-0"
            title={`Open lobby TV display for ${centre.name}`}
          >
            <Tv className="w-3.5 h-3.5" />
            Open TV
          </a>
          <button
            type="button"
            onClick={async () => {
              const url = `${window.location.origin}/tv/${encodeURIComponent(centre.id)}?fullscreen=1&lang=${lang || 'en'}`;
              try {
                await navigator.clipboard.writeText(url);
                pushToast('TV Link Copied', `Open on Smart TV for ${centre.name}`, 'success');
              } catch {
                pushToast('Copy Failed', url, 'info');
              }
            }}
            className="p-2.5 rounded-xl glass-pill text-slate-700 hover:bg-white transition shrink-0"
            title="Copy direct TV link"
            aria-label="Copy direct TV link"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <form onSubmit={handleVerifyQR} className="flex items-center gap-2 flex-1 sm:flex-none">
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
      </div>

      {/* Services / Departments Offered to Citizens */}
      <div className="glass rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            Services Offered on {centre.name} ({centre.departments.length})
          </h3>
          <span className="text-[11px] text-slate-500">
            Citizens can book tokens for these services
          </span>
        </div>

        <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-6 gap-2">
          <input
            type="text"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            placeholder="New service name (e.g. Cardiology OPD)"
            className="sm:col-span-3 glass-input rounded-xl px-3 py-2 text-xs"
            required
          />
          <input
            type="text"
            value={newDeptPrefix}
            onChange={(e) => setNewDeptPrefix(e.target.value)}
            placeholder="Prefix (CRD)"
            maxLength={4}
            className="glass-input rounded-xl px-3 py-2 text-xs uppercase"
          />
          <input
            type="number"
            min="1"
            max="60"
            value={newDeptMins}
            onChange={(e) => setNewDeptMins(e.target.value)}
            placeholder="Mins"
            className="glass-input rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="py-2 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-indigo-500 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Service
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {centre.departments.map((dept) => {
            const isEditing = editingDeptId === dept.id;
            const isAvailable = dept.available !== false;
            return (
              <div
                key={dept.id}
                className={`rounded-2xl border p-3 transition ${
                  isAvailable
                    ? 'bg-white/70 border-slate-200/80'
                    : 'bg-rose-50/75 border-rose-200'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editDeptForm.name}
                      onChange={(e) =>
                        setEditDeptForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="w-full glass-input rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={editDeptForm.avgMins}
                        onChange={(e) =>
                          setEditDeptForm((f) => ({ ...f, avgMins: e.target.value }))
                        }
                        className="w-20 glass-input rounded-lg px-2 py-1 text-xs"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingDeptId(null)}
                          className="p-1.5 rounded-lg glass-pill text-slate-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => saveEditDept(dept.id)}
                          className="p-1.5 rounded-lg bg-sky-600 text-white"
                        >
                          <Save className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{dept.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Prefix: <strong>{dept.prefix}</strong> · ~{dept.avgMins}m/visitor
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEditDept(dept)}
                          className="p-1.5 rounded-lg bg-sky-500/10 text-sky-700 hover:bg-sky-500/20"
                          title="Edit service"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        {centre.departments.length > 1 && (
                          <button
                            onClick={() => deleteDepartmentFromCentre(centre.id, dept.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                            title="Delete service"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDepartmentInCentre(centre.id, dept.id, {
                          available: !isAvailable,
                        })
                      }
                      className={`w-full py-1.5 px-2.5 rounded-xl text-[11px] font-bold border transition ${
                        isAvailable
                          ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20'
                          : 'bg-rose-500/15 border-rose-500/35 text-rose-700 hover:bg-rose-500/25'
                      }`}
                    >
                      {isAvailable ? '● Available (Tap to mark Unavailable)' : '✕ Unavailable (Tap to mark Available)'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Smart Counter Allocation Banner + Add Counter */}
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
          <div
            key={cnt.id}
            className="glass rounded-3xl p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-slate-900 truncate">{cnt.name}</h3>
                <div className="flex items-center gap-1 shrink-0">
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
                  {centre.counters.length > 1 && (
                    <button
                      onClick={() => deleteCounterFromCentre(centre.id, cnt.id)}
                      className="p-1.5 rounded-full bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                      title="Delete counter"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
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
          </div>
        ))}
      </div>

      {/* Walk-In vs Online Slot Quota & Crowd Emergency Mode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-slate-900">
              Walk-In Quota: <span className="text-teal-700">{walkInQuota}% Walk-In</span> /{' '}
              <span className="text-sky-700">{100 - walkInQuota}% Online</span>
            </p>
            <p className="text-[11px] text-slate-500">
              Prevents remote bookings from taking all early slots.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              type="range"
              min="20"
              max="90"
              step="5"
              value={walkInQuota}
              onChange={(e) =>
                updateServiceCentre(centre.id, { walkInQuotaPct: Number(e.target.value) })
              }
              className="w-28 accent-teal-600"
            />
            <span className="text-xs font-bold text-slate-700 w-9 text-right">{walkInQuota}%</span>
          </div>
        </div>

        <div
          className={`glass rounded-2xl p-4 flex items-center justify-between gap-3 ${
            centre.crowdEmergency ? 'border-rose-500/45 bg-rose-500/10' : ''
          }`}
        >
          <div>
            <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <AlertTriangle
                className={`w-4 h-4 ${centre.crowdEmergency ? 'text-rose-600' : 'text-amber-600'}`}
              />
              Crowd Emergency Mode
            </p>
            <p className="text-[11px] text-slate-500">
              {centre.crowdEmergency
                ? 'Safety alert active — citizens warned to use alternate centres.'
                : 'Trigger safety alert if lobby hits unsafe crowding or disruption.'}
            </p>
          </div>
          <button
            onClick={() =>
              updateServiceCentre(centre.id, { crowdEmergency: !centre.crowdEmergency })
            }
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
              centre.crowdEmergency
                ? 'bg-rose-600 text-white hover:bg-rose-500'
                : 'bg-amber-500/15 border border-amber-500/35 text-amber-900 hover:bg-amber-500/25'
            }`}
          >
            {centre.crowdEmergency ? 'End Alert' : 'Activate'}
          </button>
        </div>
      </div>

      {/* Live Queue List */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-600" />
            Waiting Queue ({centreTokens.length})
          </h3>
          <span className="text-[11px] text-slate-500">
            Staff scans patient token to check in &amp; approve priority
          </span>
        </div>

        {centreTokens.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No waiting tokens in this centre right now.
          </p>
        ) : (
          <div className="space-y-2.5">
            {centreTokens.map((tk) => (
              <div
                key={tk.id}
                className="rounded-2xl bg-white/70 border border-slate-200/80 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold text-sm text-sky-600">
                      {tk.tokenNumber}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {tk.visitorName}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        tk.checkedIn
                          ? 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25'
                          : 'bg-amber-500/12 text-amber-800 border-amber-500/25'
                      }`}
                    >
                      {tk.checkedIn ? 'Checked In' : 'Not Checked In'}
                    </span>
                    {tk.priority !== 'standard' && (
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          tk.priorityStatus === 'approved'
                            ? 'bg-indigo-500/15 text-indigo-700 border-indigo-500/30'
                            : 'bg-amber-500/15 text-amber-800 border-amber-500/30'
                        }`}
                      >
                        {tk.priority}{' '}
                        {tk.priorityStatus === 'approved' ? '(Verified)' : '(Pending)'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {tk.department} · Counter {tk.counterId} · Booked {tk.bookedAt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {!tk.checkedIn && (
                    <button
                      onClick={() => checkInToken(tk.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-500 transition"
                    >
                      Check In
                    </button>
                  )}
                  {tk.priority !== 'standard' && tk.priorityStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => approvePriority(tk.id, true)}
                        className="px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-500 transition"
                      >
                        Approve Priority
                      </button>
                      <button
                        onClick={() => approvePriority(tk.id, false)}
                        className="px-2 py-1.5 rounded-xl glass-pill text-[11px] font-semibold text-slate-600 hover:bg-white"
                      >
                        Standard
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Missed / No-Show Re-Queue Panel */}
      {missedTokens.length > 0 && (
        <div className="glass rounded-3xl p-4 sm:p-5 border-amber-500/25">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2 mb-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Missed Turns ({missedTokens.length}) — Re-Queue Without Stalling Counter
          </h3>
          <div className="space-y-2">
            {missedTokens.map((tk) => (
              <div
                key={tk.id}
                className="rounded-2xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <span className="font-extrabold text-xs text-slate-900 mr-2">
                    {tk.tokenNumber}
                  </span>
                  <span className="text-xs text-slate-700">{tk.visitorName}</span>
                </div>
                <button
                  onClick={() => requeueMissedToken(tk.id)}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-500 transition"
                >
                  Re-Queue (+3 spots)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
