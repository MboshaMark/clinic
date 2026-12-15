"use client";

import { useState, useEffect, useCallback } from "react";
import { Stethoscope, Calendar, Clock, Loader2, ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { DashboardAuthGate } from "@/components/DashboardAuthGate";
import {
  formatDateFriendly,
  formatTimeEat,
  getTodayEat,
  STATUS_LABELS,
} from "@/lib/constants";

type Appt = {
  id: number;
  referenceNo: string;
  patientName: string;
  patientPhone: string;
  serviceName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  bookingSource: string;
  reasonForVisit: string | null;
};

export default function DoctorDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"today" | "upcoming" | "history">("today");
  const [appointments, setAppointments] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === "doctor") {
      loadAppointments();
    }
  }, [user, loadAppointments]);

  if (authLoading) {
    return (
      <div className="py-24 text-center text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
        Loading doctor schedule...
      </div>
    );
  }

  if (!user || user.role !== "doctor") {
    return <DashboardAuthGate requiredRole="Doctor" currentRole={user?.role} />;
  }

  const today = getTodayEat();
  const todayList = appointments.filter((a) => a.appointmentDate === today);
  const upcomingList = appointments.filter(
    (a) => a.appointmentDate > today && a.status !== "cancelled"
  );
  const historyList = appointments.filter(
    (a) => a.appointmentDate < today || a.status === "completed" || a.status === "cancelled"
  );

  const activeList =
    tab === "today" ? todayList : tab === "upcoming" ? upcomingList : historyList;

  const handleStatusChange = async (id: number, status: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Status update failed.", "error");
    } else {
      showToast(`Appointment marked as ${status}.`, "success");
      loadAppointments();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs items={[{ label: "Doctor Dashboard" }]} />

      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-4">
          <span className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Stethoscope className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Doctor Appointment Schedule · EAT
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              {user.fullName}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Review your daily consultations, upcoming bookings, and visit
              statuses.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-sky-50 px-4 py-2.5">
            <p className="font-heading text-xl font-bold text-sky-800">
              {todayList.length}
            </p>
            <p className="text-[11px] font-medium text-sky-700">Today</p>
          </div>
          <div className="rounded-xl bg-teal-50 px-4 py-2.5">
            <p className="font-heading text-xl font-bold text-teal-800">
              {upcomingList.length}
            </p>
            <p className="text-[11px] font-medium text-teal-700">Upcoming</p>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-2.5">
            <p className="font-heading text-xl font-bold text-slate-800">
              {historyList.length}
            </p>
            <p className="text-[11px] font-medium text-slate-600">History</p>
          </div>
        </div>
      </div>

      {/* Scope Boundary Notice (Explicit Prompt Requirement) */}
      <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center gap-2.5">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
        <p>
          <strong>Appointment Management Scope Only:</strong> Per project
          requirements, this portal deliberately excludes clinical diagnosis,
          prescriptions, or medical record decision-making functionality.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { key: "today", label: `Today's Schedule (${todayList.length})` },
          { key: "upcoming", label: `Upcoming (${upcomingList.length})` },
          { key: "history", label: `Appointment History (${historyList.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as "today" | "upcoming" | "history")}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t.key
                ? "border-sky-600 text-sky-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
          Loading appointments...
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-600">
          No appointments found in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((a) => {
            const badge = STATUS_LABELS[a.status] ?? STATUS_LABELS.pending;
            return (
              <div
                key={a.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs transition-shadow"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-700">
                      {a.referenceNo}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="text-[11px] rounded bg-slate-100 px-2 py-0.5 text-slate-600 capitalize">
                      {a.bookingSource.replace("_", "-")}
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-lg text-slate-900">
                    {a.patientName}{" "}
                    <span className="font-normal text-sm text-slate-500">
                      · {a.serviceName}
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-sky-600" />
                      {formatDateFriendly(a.appointmentDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {formatTimeEat(a.appointmentTime)}
                    </span>
                    <span>Phone: {a.patientPhone}</span>
                  </div>
                  {a.reasonForVisit && (
                    <p className="text-xs text-slate-500 pt-0.5">
                      Booking note: {a.reasonForVisit}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label
                    htmlFor={`doc-status-${a.id}`}
                    className="text-xs font-semibold text-slate-600"
                  >
                    Status:
                  </label>
                  <select
                    id={`doc-status-${a.id}`}
                    value={a.status}
                    onChange={(e) => handleStatusChange(a.id, e.target.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${badge.className}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
