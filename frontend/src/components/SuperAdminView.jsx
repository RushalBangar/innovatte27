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
  Pencil,
  Save,
  X,
  UserCheck,
} from 'lucide-react';
import { useQueue } from '../context/QueueContext';

export default function SuperAdminView() {
  const {
    centres,
    centreAdmins,
    tokens,
    addServiceCentre,
    updateServiceCentre,
    deleteServiceCentre,
    toggleCentreActive,
    addCentreAdmin,
    updateCentreAdmin,
    removeCentreAdmin,
    setUser,
    setRole,
    pushToast,
  } = useQueue();

  // Unified New Centre + Optional 1 Admin Form
  const [centreName, setCentreName] = useState('');
  const [category, setCategory] = useState('hospital');
  const [address, setAddress] = useState('');
  const [deptName, setDeptName] = useState('');
  const [prefix, setPrefix] = useState('');
  const [avgMins, setAvgMins] = useState(5);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  // Inline Edit Centre State
  const [editingCentreId, setEditingCentreId] = useState(null);
  const [editCentreForm, setEditCentreForm] = useState({
    name: '',
    category: 'hospital',
    address: '',
  });

  // Inline Assign / Edit Admin State (scoped per centre card)
  const [editingAdminForCentre, setEditingAdminForCentre] = useState(null);
  const [adminForm, setAdminForm] = useState({ id: null, name: '', email: '' });

  const handleAddCentreWithAdmin = (e) => {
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
    if (created && adminName.trim() && adminEmail.trim()) {
      addCentreAdmin({
        name: adminName,
        email: adminEmail,
        centreId: created.id,
      });
    }
    setCentreName('');
    setAddress('');
    setDeptName('');
    setPrefix('');
    setAdminName('');
    setAdminEmail('');
  };

  const startEditCentre = (c) => {
    setEditingCentreId(c.id);
    setEditCentreForm({ name: c.name, category: c.category, address: c.address });
  };

  const saveEditCentre = (centreId) => {
    if (!editCentreForm.name.trim() || !editCentreForm.address.trim()) return;
    updateServiceCentre(centreId, {
      name: editCentreForm.name.trim(),
      category: editCentreForm.category,
      address: editCentreForm.address.trim(),
    });
    setEditingCentreId(null);
  };

  const startAdminEdit = (centreId, existingAdmin) => {
    setEditingAdminForCentre(centreId);
    setAdminForm({
      id: existingAdmin?.id || null,
      name: existingAdmin?.name || '',
      email: existingAdmin?.email || '',
    });
  };

  const saveAdminForCentre = (centreId) => {
    if (!adminForm.name.trim() || !adminForm.email.trim()) return;
    if (adminForm.id) {
      updateCentreAdmin(adminForm.id, {
        name: adminForm.name.trim(),
        email: adminForm.email.trim().toLowerCase(),
        centreId,
      });
    } else {
      addCentreAdmin({
        name: adminForm.name,
        email: adminForm.email,
        centreId,
      });
    }
    setEditingAdminForCentre(null);
  };

  const impersonateAdmin = (admin, centreNameLabel) => {
    setUser({
      name: admin.name,
      email: admin.email,
      provider: 'Firebase OAuth',
      assignedCentreId: admin.centreId,
    });
    setRole('admin');
    pushToast('Switched to Centre Admin', `Scoped to ${centreNameLabel}`, 'info');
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
            <p className="text-[10px] text-slate-500 font-semibold">1:1 Admins</p>
          </div>
          <div className="rounded-2xl bg-white/70 border border-slate-200/80 px-3 py-2">
            <p className="text-lg font-extrabold text-emerald-600">
              {tokens.filter((t) => t.status === 'waiting').length}
            </p>
            <p className="text-[10px] text-slate-500 font-semibold">Active Tokens</p>
          </div>
        </div>
      </motion.div>

      {/* Unified Add Service Centre + Assign Its 1 Admin Form */}
      <form onSubmit={handleAddCentreWithAdmin} className="glass rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600" />
            Onboard Service Centre &amp; Assign Admin (1:1)
          </h2>
          <span className="text-[11px] text-slate-500">1 Admin per Service Centre</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Centre Details */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              1. Service Centre Details
            </p>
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
                placeholder="Primary Service (OPD)"
                className="col-span-2 glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <input
                type="text"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="Prefix"
                maxLength={4}
                className="glass-input rounded-xl px-3 py-2.5 text-xs uppercase"
              />
            </div>
          </div>

          {/* Assigned Admin */}
          <div className="space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                2. Assigned Admin (Scoped to this Centre)
              </p>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Admin Full Name (optional now)"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Admin Email (e.g. admin@hospital.in)"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <p className="text-[11px] text-slate-500 leading-relaxed">
                This admin will only manage services, counters, and queues for this specific centre.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:brightness-110 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Create Service Centre
            </button>
          </div>
        </div>
      </form>

      {/* Unified 1:1 Service Centres & Their Assigned Admin */}
      <div className="glass rounded-3xl p-5">
        <h3 className="font-extrabold text-sm text-slate-900 mb-3">
          Service Centres &amp; Assigned Admins ({centres.length})
        </h3>
        <div className="space-y-3">
          {centres.map((c) => {
            const admin = centreAdmins.find((a) => a.centreId === c.id);
            const isEditingCentre = editingCentreId === c.id;
            const isEditingAdmin = editingAdminForCentre === c.id;

            return (
              <div
                key={c.id}
                className="rounded-2xl bg-white/75 border border-slate-200/80 p-4 space-y-3"
              >
                {/* Top Row: Centre Info & Actions */}
                {isEditingCentre ? (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      value={editCentreForm.name}
                      onChange={(e) =>
                        setEditCentreForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="glass-input rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={editCentreForm.category}
                      onChange={(e) =>
                        setEditCentreForm((f) => ({ ...f, category: e.target.value }))
                      }
                      className="glass-input rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="hospital">Hospital</option>
                      <option value="bank">Bank</option>
                      <option value="ration">Ration Store</option>
                      <option value="govt">Govt / RTO</option>
                    </select>
                    <input
                      type="text"
                      value={editCentreForm.address}
                      onChange={(e) =>
                        setEditCentreForm((f) => ({ ...f, address: e.target.value }))
                      }
                      className="glass-input rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setEditingCentreId(null)}
                        className="px-2.5 py-1.5 rounded-lg glass-pill text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => saveEditCentre(c.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 truncate">
                          {c.name}
                        </span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {c.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.address} · {c.departments.length} services · {c.counters.length} counters
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => toggleCentreActive(c.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border transition ${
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
                      <button
                        onClick={() => startEditCentre(c)}
                        className="p-1.5 rounded-xl bg-sky-500/10 text-sky-700 hover:bg-sky-500/20"
                        title="Edit centre"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteServiceCentre(c.id)}
                        className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                        title="Delete centre"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Bottom Row: Its 1 Assigned Admin */}
                <div className="pt-2.5 border-t border-slate-200/70">
                  {isEditingAdmin ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                      <input
                        type="text"
                        value={adminForm.name}
                        onChange={(e) => setAdminForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Admin Name"
                        className="glass-input rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="email"
                        value={adminForm.email}
                        onChange={(e) => setAdminForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="Admin Email"
                        className="glass-input rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingAdminForCentre(null)}
                          className="px-2.5 py-1.5 rounded-lg glass-pill text-xs font-semibold text-slate-600 flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Cancel
                        </button>
                        <button
                          onClick={() => saveAdminForCentre(c.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Save className="w-3 h-3" /> Save Admin
                        </button>
                      </div>
                    </div>
                  ) : admin ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {admin.name}
                        </span>
                        <span className="text-[11px] text-slate-500 truncate hidden xs:inline">
                          ({admin.email})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => impersonateAdmin(admin, c.name)}
                          className="px-2.5 py-1 rounded-xl glass-pill text-[11px] font-bold text-indigo-700 hover:bg-indigo-500/10 flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          Open Console
                        </button>
                        <button
                          onClick={() => startAdminEdit(c.id, admin)}
                          className="p-1.5 rounded-xl bg-sky-500/10 text-sky-700 hover:bg-sky-500/20"
                          title="Edit admin"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeCentreAdmin(admin.id)}
                          className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                          title="Remove admin"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-amber-700 font-semibold">
                        No admin assigned yet
                      </span>
                      <button
                        onClick={() => startAdminEdit(c.id, null)}
                        className="px-3 py-1 rounded-xl bg-indigo-500/12 border border-indigo-500/25 text-indigo-700 text-[11px] font-bold flex items-center gap-1 hover:bg-indigo-500/20 transition"
                      >
                        <UserPlus className="w-3 h-3" />
                        Assign Admin
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
