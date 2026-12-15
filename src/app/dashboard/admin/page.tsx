"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  BriefcaseMedical,
  Ban,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { DashboardAuthGate } from "@/components/DashboardAuthGate";
import { formatKes, getTodayEat, generateTimeSlots } from "@/lib/constants";

type AdminStats = {
  kpis: {
    totalAppointments: number;
    todayAppointments: number;
    confirmedAppointments: number;
    completedAppointments: number;
    pendingAppointments: number;
    cancelledAppointments: number;
    registeredPatients: number;
    availableDoctors: number;
    estimatedRevenueKes: number;
  };
  byStatus: { name: string; count: number }[];
  byService: { name: string; fullName: string; count: number }[];
  byDoctor: { name: string; fullName: string; count: number }[];
  bySource: { name: string; count: number }[];
};

type DoctorRow = {
  id: number;
  fullName: string;
  specialty: string;
  qualifications: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
};

type ServiceRow = {
  id: number;
  name: string;
  category: string;
  durationMinutes: number;
  feeKes: number;
  isActive: boolean;
};

type UserRow = {
  id: number;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
};

type BlockedSlotRow = {
  id: number;
  doctorId: number;
  doctorName: string;
  slotDate: string;
  slotTime: string;
  reason: string | null;
};

const PIE_COLORS = ["#0D9488", "#0284C7", "#F59E0B", "#E11D48"];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<
    "overview" | "doctors" | "services" | "slots" | "users"
  >("overview");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlotRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Service Form
  const [svcName, setSvcName] = useState("");
  const [svcCat, setSvcCat] = useState("Primary Care");
  const [svcDesc, setSvcDesc] = useState("");
  const [svcFee, setSvcFee] = useState("1500");
  const [svcDur, setSvcDur] = useState("30");

  // Add Blocked Slot Form
  const [bsDocId, setBsDocId] = useState("");
  const [bsDate, setBsDate] = useState(getTodayEat());
  const [bsTime, setBsTime] = useState("11:00");
  const [bsReason, setBsReason] = useState("Staff meeting");

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    setLoading(true);
    try {
      const [stRes, dRes, sRes, uRes, bRes] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/doctors", { cache: "no-store" }),
        fetch("/api/services?all=true", { cache: "no-store" }),
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/blocked-slots", { cache: "no-store" }),
      ]);
      if (stRes.ok) setStats(await stRes.json());
      if (dRes.ok) {
        const dd = await dRes.json();
        setDoctors(dd.doctors ?? []);
        if (!bsDocId && dd.doctors?.[0]) setBsDocId(String(dd.doctors[0].id));
      }
      if (sRes.ok) setServices((await sRes.json()).services ?? []);
      if (uRes.ok) setUsers((await uRes.json()).users ?? []);
      if (bRes.ok) setBlockedSlots((await bRes.json()).blockedSlots ?? []);
    } finally {
      setLoading(false);
    }
  }, [user, bsDocId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (authLoading) {
    return (
      <div className="py-24 text-center text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
        Loading administrator dashboard...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <DashboardAuthGate requiredRole="Administrator" currentRole={user?.role} />
    );
  }

  const toggleDoctorAvail = async (doc: DoctorRow) => {
    const res = await fetch(`/api/doctors/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !doc.isAvailable }),
    });
    if (res.ok) {
      showToast(
        `${doc.fullName} marked as ${!doc.isAvailable ? "available" : "unavailable"}.`,
        "success"
      );
      loadAll();
    }
  };

  const toggleServiceActive = async (svc: ServiceRow) => {
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    if (res.ok) {
      showToast(`Updated ${svc.name}.`, "success");
      loadAll();
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: svcName,
        category: svcCat,
        description: svcDesc,
        feeKes: Number(svcFee),
        durationMinutes: Number(svcDur),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not add service.", "error");
    } else {
      showToast(`Added "${svcName}".`, "success");
      setSvcName("");
      setSvcDesc("");
      loadAll();
    }
  };

  const handleBlockSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/blocked-slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctorId: Number(bsDocId),
        slotDate: bsDate,
        slotTime: bsTime,
        reason: bsReason,
      }),
    });
    if (res.ok) {
      showToast("Time slot blocked in clinic schedule.", "success");
      loadAll();
    }
  };

  const handleUnblockSlot = async (id: number) => {
    const res = await fetch(`/api/blocked-slots?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Slot released back to available schedule.", "info");
      loadAll();
    }
  };

  const toggleUserActive = async (u: UserRow) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
    });
    if (res.ok) {
      showToast(`Account status updated for ${u.fullName}.`, "success");
      loadAll();
    }
  };

  const tabs = [
    { key: "overview", label: "Analytics Overview", icon: LayoutDashboard },
    { key: "doctors", label: "Doctors", icon: Stethoscope },
    { key: "services", label: "Medical Services", icon: BriefcaseMedical },
    { key: "slots", label: "Schedule Slot Holds", icon: Ban },
    { key: "users", label: "User Accounts", icon: Users },
  ] as const;

  const slotChoices = generateTimeSlots("08:30", "17:00", 30);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs items={[{ label: "Administrator Dashboard" }]} />

      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
            Clinic Administration · Kenya (KES / EAT)
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
            Administrator Dashboard
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Live clinic appointment analytics and management for doctors,
            services, blocked slots, and accounts.
          </p>
        </div>
        {stats && (
          <div className="rounded-2xl bg-slate-800 border border-slate-700 px-5 py-3 text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Demo Confirmed/Completed Value
            </p>
            <p className="font-heading text-2xl font-bold text-teal-300">
              {formatKes(stats.kpis.estimatedRevenueKes)}
            </p>
          </div>
        )}
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.key
                  ? "bg-sky-600 text-white shadow-xs"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading && !stats ? (
        <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
          Loading clinic metrics...
        </div>
      ) : tab === "overview" && stats ? (
        <div className="space-y-6">
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Appointments", value: stats.kpis.totalAppointments, tone: "text-slate-900 bg-white border-slate-200" },
              { label: "Today (EAT)", value: stats.kpis.todayAppointments, tone: "text-sky-900 bg-sky-50 border-sky-200" },
              { label: "Confirmed", value: stats.kpis.confirmedAppointments, tone: "text-teal-900 bg-teal-50 border-teal-200" },
              { label: "Cancelled", value: stats.kpis.cancelledAppointments, tone: "text-rose-900 bg-rose-50 border-rose-200" },
              { label: "Registered Patients", value: stats.kpis.registeredPatients, tone: "text-emerald-900 bg-emerald-50 border-emerald-200" },
              { label: "Available Doctors", value: stats.kpis.availableDoctors, tone: "text-indigo-900 bg-indigo-50 border-indigo-200" },
            ].map((k) => (
              <div
                key={k.label}
                className={`rounded-2xl border p-4 ${k.tone}`}
              >
                <p className="text-xs font-semibold opacity-80">{k.label}</p>
                <p className="font-heading text-3xl font-extrabold mt-1">
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Recharts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-heading font-bold text-base text-slate-900 mb-4">
                Appointments by Medical Service
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byService} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-18} textAnchor="end" height={50} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0284C7" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-heading font-bold text-base text-slate-900 mb-4">
                Appointments by Status
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.byStatus}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {stats.byStatus.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-heading font-bold text-base text-slate-900 mb-4">
                Doctor Workload Distribution
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byDoctor} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={115} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0D9488" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-heading font-bold text-base text-slate-900 mb-4">
                Booking Channels (Online vs Walk-in vs Phone)
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.bySource}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0F766E" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : tab === "doctors" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-heading font-bold text-slate-900">
                  {d.fullName}
                </h3>
                <p className="text-xs text-sky-700 font-medium">{d.specialty}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {d.qualifications} · Hours: {d.startTime}–{d.endTime} EAT
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleDoctorAvail(d)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  d.isAvailable
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-800"
                    : "bg-rose-50 border-rose-200 text-rose-800 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-800"
                }`}
              >
                {d.isAvailable ? "Available" : "Unavailable"}
              </button>
            </div>
          ))}
        </div>
      ) : tab === "services" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {services.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-heading font-bold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-600">
                    {s.category} · {s.durationMinutes} mins ·{" "}
                    <strong>{formatKes(s.feeKes)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleServiceActive(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    s.isActive
                      ? "bg-teal-50 text-teal-800 border-teal-200"
                      : "bg-slate-100 text-slate-600 border-slate-300"
                  }`}
                >
                  {s.isActive ? "Active" : "Hidden"}
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={handleAddService}
            className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 self-start"
          >
            <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-sky-600" />
              Add Outpatient Service
            </h3>
            <input
              type="text"
              required
              value={svcName}
              onChange={(e) => setSvcName(e.target.value)}
              placeholder="Service Name (e.g., Nutrition Counselling)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={svcCat}
              onChange={(e) => setSvcCat(e.target.value)}
              placeholder="Category"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={100}
                value={svcFee}
                onChange={(e) => setSvcFee(e.target.value)}
                placeholder="Fee (KES)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={10}
                value={svcDur}
                onChange={(e) => setSvcDur(e.target.value)}
                placeholder="Duration (mins)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              value={svcDesc}
              onChange={(e) => setSvcDesc(e.target.value)}
              placeholder="Brief plain-language description..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-2.5 text-sm font-semibold"
            >
              Add Service
            </button>
          </form>
        </div>
      ) : tab === "slots" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-heading font-bold text-base text-slate-900">
              Active Clinic Slot Holds ({blockedSlots.length})
            </h2>
            {blockedSlots.length === 0 ? (
              <p className="text-sm text-slate-500">No blocked slots configured.</p>
            ) : (
              blockedSlots.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900">
                      {b.doctorName} · {b.slotDate} at {b.slotTime} EAT
                    </p>
                    <p className="text-xs text-slate-500">{b.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblockSlot(b.id)}
                    aria-label="Remove slot hold"
                    className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
          <form
            onSubmit={handleBlockSlot}
            className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 self-start"
          >
            <h3 className="font-heading font-bold text-base text-slate-900">
              Block a Time Slot
            </h3>
            <p className="text-xs text-slate-600">
              Blocked slots immediately appear as unavailable in the patient
              booking wizard.
            </p>
            <select
              value={bsDocId}
              onChange={(e) => setBsDocId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              min={getTodayEat()}
              value={bsDate}
              onChange={(e) => setBsDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              value={bsTime}
              onChange={(e) => setBsTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {slotChoices.map((s) => (
                <option key={s} value={s}>
                  {s} EAT
                </option>
              ))}
            </select>
            <input
              type="text"
              value={bsReason}
              onChange={(e) => setBsReason(e.target.value)}
              placeholder="Reason (e.g., Staff briefing)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 text-sm font-semibold"
            >
              Block Slot
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {u.fullName}
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-xs">
                    {u.email}
                  </td>
                  <td className="px-4 py-3 capitalize font-medium text-sky-800">
                    {u.role}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isActive
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-rose-50 text-rose-800"
                      }`}
                    >
                      {u.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== user.id && (
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u)}
                        className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                      >
                        {u.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
