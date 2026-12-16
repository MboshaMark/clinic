"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  Calendar,
  Loader2,
  X,
  CalendarClock,
  XCircle,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RescheduleModal } from "@/components/RescheduleModal";
import { DashboardAuthGate } from "@/components/DashboardAuthGate";
import {
  formatDateFriendly,
  formatTimeEat,
  formatTimeShort,
  getTodayEat,
  STATUS_LABELS,
} from "@/lib/constants";

type Appt = {
  id: number;
  referenceNo: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  serviceId: number;
  serviceName: string;
  doctorId: number;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  bookingSource: string;
  reasonForVisit: string | null;
};

type Doctor = { id: number; fullName: string; specialty: string };
type Service = { id: number; name: string; feeKes: number };
type Slot = { time: string; available: boolean; reason: string | null };

export default function ReceptionistDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState<Appt[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "today">("all");

  const [cancelTarget, setCancelTarget] = useState<Appt | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reschedTarget, setReschedTarget] = useState<Appt | null>(null);

  // Walk-in Modal State
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [wiName, setWiName] = useState("");
  const [wiPhone, setWiPhone] = useState("");
  const [wiEmail, setWiEmail] = useState("walkin@carepoint.example");
  const [wiServiceId, setWiServiceId] = useState<number>(0);
  const [wiDoctorId, setWiDoctorId] = useState<number>(0);
  const [wiDate, setWiDate] = useState(getTodayEat());
  const [wiTime, setWiTime] = useState("");
  const [wiSource, setWiSource] = useState<"walk_in" | "phone">("walk_in");
  const [wiReason, setWiReason] = useState("");
  const [wiSlots, setWiSlots] = useState<Slot[]>([]);
  const [wiSubmitting, setWiSubmitting] = useState(false);
  const [wiError, setWiError] = useState("");

  const loadMeta = useCallback(async () => {
    const [dRes, sRes] = await Promise.all([
      fetch("/api/doctors"),
      fetch("/api/services"),
    ]);
    if (dRes.ok) {
      const dd = await dRes.json();
      setDoctors(dd.doctors ?? []);
      if (dd.doctors?.[0]) setWiDoctorId(dd.doctors[0].id);
    }
    if (sRes.ok) {
      const ss = await sRes.json();
      setServices(ss.services ?? []);
      if (ss.services?.[0]) setWiServiceId(ss.services[0].id);
    }
  }, []);

  const loadAppointments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (doctorFilter !== "all") params.set("doctorId", doctorFilter);
      const effectiveDate = viewMode === "today" ? getTodayEat() : dateFilter;
      if (effectiveDate) params.set("date", effectiveDate);

      const res = await fetch(`/api/appointments?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [user, search, statusFilter, doctorFilter, dateFilter, viewMode]);

  useEffect(() => {
    if (user && (user.role === "receptionist" || user.role === "admin")) {
      loadMeta();
      loadAppointments();
    }
  }, [user, loadMeta, loadAppointments]);

  useEffect(() => {
    if (!walkInOpen || !wiDoctorId || !wiDate) return;
    fetch(`/api/availability?doctorId=${wiDoctorId}&date=${wiDate}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => setWiSlots(d.slots ?? []))
      .catch(() => setWiSlots([]));
  }, [walkInOpen, wiDoctorId, wiDate]);

  if (authLoading) {
    return (
      <div className="py-24 text-center text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
        Loading receptionist console...
      </div>
    );
  }

  if (!user || (user.role !== "receptionist" && user.role !== "admin")) {
    return (
      <DashboardAuthGate requiredRole="Receptionist" currentRole={user?.role} />
    );
  }

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not update status.", "error");
    } else {
      showToast(`Appointment status updated to ${status}.`, "success");
      loadAppointments();
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await updateStatus(cancelTarget.id, "cancelled");
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setWiError("");
    if (!wiTime) {
      setWiError("Please select an available time slot.");
      return;
    }
    setWiSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: wiServiceId,
          doctorId: wiDoctorId,
          appointmentDate: wiDate,
          appointmentTime: wiTime,
          patientName: wiName,
          patientPhone: wiPhone,
          patientEmail: wiEmail,
          reasonForVisit: wiReason,
          bookingSource: wiSource,
          status: "confirmed",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWiError(data.error || "Failed to register walk-in.");
      } else {
        showToast(
          `Registered ${wiSource === "walk_in" ? "walk-in" : "phone"} booking: ${data.appointment.referenceNo}`,
          "success"
        );
        setWalkInOpen(false);
        setWiName("");
        setWiPhone("");
        setWiReason("");
        setWiTime("");
        loadAppointments();
      }
    } finally {
      setWiSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs items={[{ label: "Receptionist Dashboard" }]} />

      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-slate-700 p-6 shadow-xs bg-cover bg-center"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 118, 110, 0.82) 100%), url('/images/clinic-reception.webp')",
          backgroundPosition: "center 48%",
        }}
      >
        <div className="flex items-start gap-3">
          <span className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <ClipboardList className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-100">
              Front Desk Operations · EAT
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Receptionist Dashboard
            </h1>
            <p className="text-sm text-slate-100">
              Signed in as {user.fullName}. View schedules, search patients,
              update statuses, or register walk-in visits.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "today" ? "all" : "today")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
              viewMode === "today"
                ? "bg-sky-600 border-sky-600 text-white"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Calendar className="h-4 w-4" />
            {viewMode === "today" ? "Showing Today's Schedule" : "Today's Schedule"}
          </button>
          <button
            type="button"
            onClick={() => setWalkInOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Register Walk-in / Phone Booking
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <label htmlFor="rec-search" className="sr-only">
            Search appointments
          </label>
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="rec-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient name, ref no, phone..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          aria-label="Filter by doctor"
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Doctors</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.fullName}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            aria-label="Filter by date"
            type="date"
            disabled={viewMode === "today"}
            value={viewMode === "today" ? getTodayEat() : dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setDoctorFilter("all");
              setDateFilter("");
              setViewMode("all");
            }}
            title="Reset filters"
            className="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-600"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing <strong>{appointments.length}</strong> appointments
          </span>
          <span>All times in East Africa Time (EAT)</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
            Refreshing schedule...
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-14 text-center text-slate-500 text-sm">
            No appointments match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ref</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Service / Doctor</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => {
                  const badge = STATUS_LABELS[a.status] ?? STATUS_LABELS.pending;
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-sky-700 whitespace-nowrap">
                        {a.referenceNo}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {a.patientName}
                        </p>
                        <p className="text-xs text-slate-500">{a.patientPhone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{a.serviceName}</p>
                        <p className="text-xs text-slate-500">{a.doctorName}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-700">
                        <p className="font-semibold">
                          {formatDateFriendly(a.appointmentDate)}
                        </p>
                        <p>{formatTimeEat(a.appointmentTime)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 capitalize">
                          {a.bookingSource.replace("_", "-")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Update status for ${a.referenceNo}`}
                          value={a.status}
                          onChange={(e) => updateStatus(a.id, e.target.value)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer ${badge.className}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          {a.status !== "cancelled" && (
                            <>
                              <button
                                type="button"
                                onClick={() => setReschedTarget(a)}
                                title="Reschedule"
                                className="p-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                              >
                                <CalendarClock className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(a)}
                                title="Cancel"
                                className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Walk-in / On-Behalf Booking Modal */}
      {walkInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateWalkIn}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Receptionist Booking Form
                </p>
                <h2 className="font-heading text-xl font-bold text-slate-900">
                  Register Walk-in / Phone Appointment
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {wiError && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                {wiError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Booking Channel
                </label>
                <select
                  value={wiSource}
                  onChange={(e) => setWiSource(e.target.value as "walk_in" | "phone")}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="walk_in">Walk-in (Front Desk)</option>
                  <option value="phone">Telephone Booking</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={wiName}
                  onChange={(e) => setWiName(e.target.value)}
                  placeholder="e.g., John Otieno (Demo)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={wiPhone}
                  onChange={(e) => setWiPhone(e.target.value)}
                  placeholder="+254 7XX XXX XXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (optional demo placeholder)
                </label>
                <input
                  type="email"
                  required
                  value={wiEmail}
                  onChange={(e) => setWiEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medical Service
                </label>
                <select
                  value={wiServiceId}
                  onChange={(e) => setWiServiceId(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor
                </label>
                <select
                  value={wiDoctorId}
                  onChange={(e) => {
                    setWiDoctorId(Number(e.target.value));
                    setWiTime("");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date (EAT)
              </label>
              <input
                type="date"
                min={getTodayEat()}
                value={wiDate}
                onChange={(e) => {
                  setWiDate(e.target.value);
                  setWiTime("");
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-1.5">
                Available Time Slots
              </p>
              <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto">
                {wiSlots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setWiTime(s.time)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      !s.available
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed line-through"
                        : wiTime === s.time
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-white text-slate-700 border-slate-200 hover:border-teal-400"
                    }`}
                  >
                    {formatTimeShort(s.time)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Visit Note (Optional, non-diagnostic)
              </label>
              <input
                type="text"
                value={wiReason}
                onChange={(e) => setWiReason(e.target.value)}
                placeholder="e.g., Walk-in check-up"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={wiSubmitting}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {wiSubmitting ? "Saving..." : "Confirm Walk-in Booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel appointment?"
        description={
          cancelTarget
            ? `Cancel ${cancelTarget.referenceNo} for ${cancelTarget.patientName}? This frees up the doctor's slot immediately.`
            : ""
        }
        confirmLabel="Confirm Cancellation"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <RescheduleModal
        open={Boolean(reschedTarget)}
        appointment={reschedTarget}
        onClose={() => setReschedTarget(null)}
        onSuccess={() => {
          setReschedTarget(null);
          showToast("Appointment rescheduled.", "success");
          loadAppointments();
        }}
      />
    </div>
  );
}
