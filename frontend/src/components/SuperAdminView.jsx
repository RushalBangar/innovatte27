import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  Building2,
  UserPlus,
  Trash2,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function SuperAdminView() {
  const {
    centres,
    centreAdmins,
    tokens,
    addServiceCentre,
    toggleCentreActive,
    addCentreAdmin,
    removeCentreAdmin,
    setUser,
    setRole,
    pushToast,
  } = useQueue();

  // New Centre Form
  const [centreName, setCentreName] = useState('');
  const [category, setCategory] = useState('hospital');
  const [address, setAddress] = useState('');
  const [deptName, setDeptName] = useState('');
  const [prefix, setPrefix] = useState('');
  const [avgMins, setAvgMins] = useState(5);

  // New Admin Form
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [assignCentreId, setAssignCentreId] = useState(centres[0]?.id || '');

  const handleAddCentre = (e) => {
    e.preventDefault();
    if (!centreName.trim() || !address.trim()) return;
    const created = addServiceCentre({
      name: centreName,
      category,
      address,
      avgServiceMins: avgMins,
      departmentName: deptName || 'General Service',
      prefix: prefix || category.slice(0, 3),
    });
    if (created) {
      setAssignCentreId(created.id);
    }
    setCentreName('');
    setAddress('');
    setDeptName('');
    setPrefix('');
  };

  const handleAddAdmin = (e) => {
    e.preventDefault();
    if (!adminName.trim() || !adminEmail.trim() || !assignCentreId) return;
    addCentreAdmin({
      name: adminName,
      email: adminEmail,
      centreId: assignCentreId,
    });
    setAdminName('');
    setAdminEmail('');
  };

  const impersonateAdmin = (admin) => {
    const c = centres.find((item) => item.id === admin.centreId);
    setUser({
      name: admin.name,
      email: admin.email,
      provider: 'Firebase OAuth',
      assignedCentreId: admin.centreId,
    });
    setRole('admin');
    pushToast('Switched to Centre Admin', `Scoped to ${c?.name || admin.centreId}`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Super Admin Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-500/25">
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Platform Owner · Full Access
            </span>
            <h1 className="text-xl font-extrabold text-slate-900">Super Admin Console</h1>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl bg-white/70 border border-slate-200/80 px-3 py-2">
            <p className="text-lg font-extrabold text-slate-900">{centres.length}</p>
            <p className="text-[10px] text-slate-500 font-semibold">Centres</p>
          </div>
          <div className="rounded-2xl bg-white/70 border border-slate-200/80 px-3 py-2">
            <p className="text-lg font-extrabold text-sky-600">{centreAdmins.length}</p>
            <p className="text-[10px] text-slate-500 font-semibold">Admins</p>
          </div>
          <div className="rounded-2xl bg-white/70 border border-slate-200/80 px-3 py-2">
            <p className="text-lg font-extrabold text-emerald-600">
              {tokens.filter((t) => t.status === 'waiting').length}
            </p>
            <p className="text-[10px] text-slate-500 font-semibold">Active Tokens</p>
          </div>
        </div>
      </motion.div>

      {/* Two-Column Onboarding Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Onboard Service Centre */}
        <form onSubmit={handleAddCentre} className="glass rounded-3xl p-5 space-y-3">
          <h2 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600" />
            Onboard New Service Centre
          </h2>
          <input
            type="text"
            value={centreName}
            onChange={(e) => setCentreName(e.target.value)}
            placeholder="Centre Name (e.g. City General Hospital)"
            className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="glass-input rounded-xl px-3 py-2.5 text-xs font-semibold"
            >
              <option value="hospital">Hospital</option>
              <option value="bank">Bank</option>
              <option value="ration">Ration Store</option>
              <option value="govt">Govt / RTO</option>
            </select>
            <input
              type="number"
              min="1"
              max="60"
              value={avgMins}
              onChange={(e) => setAvgMins(e.target.value)}
              placeholder="Avg mins"
              className="glass-input rounded-xl px-3 py-2.5 text-xs"
            />
          </div>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Address / Zone"
            className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="Primary Dept (e.g. OPD)"
              className="col-span-2 glass-input rounded-xl px-3.5 py-2.5 text-xs"
            />
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="Prefix (OPD)"
              maxLength={4}
              className="glass-input rounded-xl px-3 py-2.5 text-xs uppercase"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            Add Service Centre
          </button>
        </form>

        {/* Assign Centre Admin */}
        <form onSubmit={handleAddAdmin} className="glass rounded-3xl p-5 space-y-3">
          <h2 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-indigo-600" />
            Add &amp; Assign Centre Admin
          </h2>
          <p className="text-[11px] text-slate-500">
            Centre Admins only get access to the specific centre assigned below.
          </p>
          <input
            type="text"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            placeholder="Admin Full Name"
            className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
            required
          />
          <input
            type="email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            placeholder="Admin Email (e.g. admin@hospital.in)"
            className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
            required
          />
          <select
            value={assignCentreId}
            onChange={(e) => setAssignCentreId(e.target.value)}
            className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs font-semibold"
          >
            {centres.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            Create Scoped Centre Admin
          </button>
        </form>
      </div>

      {/* Assigned Centre Admins List */}
      <div className="glass rounded-3xl p-5">
        <h3 className="font-extrabold text-sm text-slate-900 mb-3">
          Centre Admins ({centreAdmins.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {centreAdmins.map((adm) => {
            const c = centres.find((item) => item.id === adm.centreId);
            return (
              <div
                key={adm.id}
                className="rounded-2xl bg-white/70 border border-slate-200/80 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{adm.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{adm.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/12 text-sky-700 border border-sky-500/25">
                    Scoped: {c?.name || adm.centreId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => impersonateAdmin(adm)}
                    className="px-2.5 py-1.5 rounded-xl glass-pill text-[11px] font-bold text-indigo-700 hover:bg-indigo-500/10"
                    title="Preview this Admin's scoped dashboard"
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => removeCentreAdmin(adm.id)}
                    className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                    title="Revoke access"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* All Centres Visibility Control */}
      <div className="glass rounded-3xl p-5">
        <h3 className="font-extrabold text-sm text-slate-900 mb-3">
          Registered Service Centres ({centres.length})
        </h3>
        <div className="space-y-2">
          {centres.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl bg-white/70 border border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 truncate">{c.name}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {c.category}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">{c.address}</p>
              </div>
              <button
                onClick={() => toggleCentreActive(c.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 border shrink-0 transition ${
                  c.active !== false
                    ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                    : 'bg-slate-200/70 text-slate-600 border-slate-300'
                }`}
              >
                {c.active !== false ? (
                  <>
                    <PlayCircle className="w-3.5 h-3.5" /> Active
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-3.5 h-3.5" /> Hidden
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
