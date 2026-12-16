"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Plus,
  User,
  CalendarClock,
  XCircle,
  Loader2,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RescheduleModal } from "@/components/RescheduleModal";
import { DashboardAuthGate } from "@/components/DashboardAuthGate";
import {
  formatDateFriendly,
  formatKes,
  formatTimeEat,
  getTodayEat,
  STATUS_LABELS,
} from "@/lib/constants";

type AppointmentRow = {
  id: number;
  referenceNo: string;
  serviceId: number;
  serviceName: string;
  serviceFeeKes: number;
  serviceDurationMinutes: number;
  doctorId: number;
  doctorName: string;
  doctorSpecialty: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  bookingSource: string;
  reasonForVisit: string | null;
};

export default function PatientDashboardPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"appointments" | "profile">("appointments");
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [cancelTarget, setCancelTarget] = useState<AppointmentRow | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reschedTarget, setReschedTarget] = useState<AppointmentRow | null>(null);
  const [detailTarget, setDetailTarget] = useState<AppointmentRow | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileDob, setProfileDob] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAppointments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch("/api/appointments?scope=mine", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setProfileName(user.fullName);
      setProfilePhone(user.phone || "");
      setProfileDob(user.dateOfBirth || "");
      loadAppointments();
    }
  }, [user, loadAppointments]);

  if (authLoading) {
    return (
      <div className="py-24 text-center text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
        Loading your patient portal...
      </div>
    );
  }

  if (!user) {
    return <DashboardAuthGate requiredRole="Patient" />;
  }

  const today = getTodayEat();
  const upcoming = appointments.filter(
    (a) =>
      a.appointmentDate >= today &&
      (a.status === "pending" || a.status === "confirmed")
  );
  const previous = appointments.filter(
    (a) =>
      a.appointmentDate < today ||
      a.status === "completed" ||
      a.status === "cancelled"
  );

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/appointments/${cancelTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to cancel appointment.", "error");
      } else {
        showToast(
          `Appointment ${cancelTarget.referenceNo} has been cancelled.`,
          "info"
        );
        setCancelTarget(null);
        await loadAppointments();
      }
    } finally {
      setCancelling(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profileName,
          phone: profilePhone,
          dateOfBirth: profileDob,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not update profile.", "error");
      } else {
        showToast("Profile updated successfully.", "success");
        await refreshUser();
      }
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs items={[{ label: "Patient Dashboard" }]} />

      {/* Welcome Header */}
      <div
        className="relative overflow-hidden rounded-3xl text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm bg-cover bg-center"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(12, 74, 110, 0.94) 0%, rgba(15, 118, 110, 0.82) 62%, rgba(15, 118, 110, 0.56) 100%), url('/images/hero-clinic.webp')",
          backgroundPosition: "center 38%",
        }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
            Patient Portal · East Africa Time (EAT)
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
            Welcome back, {user.fullName}
          </h1>
          <p className="text-sm text-sky-100 mt-1">
            Manage your upcoming outpatient visits, reschedule slots, or update
            your contact profile.
          </p>
        </div>
        <Link
          href="/book"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-sky-800 hover:bg-sky-50 px-5 py-3 text-sm font-bold shadow-sm whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Book New Appointment
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("appointments")}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === "appointments"
              ? "border-sky-600 text-sky-700"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Calendar className="h-4 w-4" />
          My Appointments ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === "profile"
              ? "border-sky-600 text-sky-700"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <User className="h-4 w-4" />
          Profile Management
        </button>
      </div>

      {tab === "appointments" ? (
        loading ? (
          <div className="py-12 text-center text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
            Loading appointments...
          </div>
        ) : (
          <div className="space-y-8">
            {/* Upcoming Appointments */}
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-slate-900">
                Upcoming Appointments ({upcoming.length})
              </h2>
              {upcoming.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3">
                  <Calendar className="h-8 w-8 text-slate-400 mx-auto" />
                  <p className="font-heading font-semibold text-slate-800">
                    No upcoming appointments scheduled
                  </p>
                  <p className="text-sm text-slate-600">
                    Book a consultation in minutes and receive an instant reference
                    number.
                  </p>
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 text-white px-5 py-2.5 text-sm font-semibold hover:bg-sky-700"
                  >
                    <Plus className="h-4 w-4" />
                    Book Appointment
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcoming.map((a) => {
                    const badge = STATUS_LABELS[a.status] ?? STATUS_LABELS.pending;
                    return (
                      <div
                        key={a.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-semibold text-sky-700">
                              {a.referenceNo}
                            </p>
                            <h3 className="font-heading font-bold text-lg text-slate-900 mt-0.5">
                              {a.serviceName}
                            </h3>
                            <p className="text-sm text-slate-600">
                              {a.doctorName}
                            </p>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-700">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Calendar className="h-4 w-4 text-sky-600" />
                            {formatDateFriendly(a.appointmentDate)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Clock className="h-4 w-4 text-teal-600" />
                            {formatTimeEat(a.appointmentTime)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setDetailTarget(a)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setReschedTarget(a)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-800"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelTarget(a)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-800"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Previous Appointments */}
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-slate-900">
                Previous &amp; Cancelled Appointments ({previous.length})
              </h2>
              {previous.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No past appointments yet.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Ref</th>
                        <th className="px-4 py-3 font-semibold">Service</th>
                        <th className="px-4 py-3 font-semibold">Doctor</th>
                        <th className="px-4 py-3 font-semibold">Date &amp; Time (EAT)</th>
                        <th className="px-4 py-3 font-semibold">Fee</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previous.map((a) => {
                        const badge = STATUS_LABELS[a.status] ?? STATUS_LABELS.pending;
                        return (
                          <tr key={a.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono text-xs text-slate-700">
                              {a.referenceNo}
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-900">
                              {a.serviceName}
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {a.doctorName}
                            </td>
                            <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                              {formatDateFriendly(a.appointmentDate)} · {formatTimeEat(a.appointmentTime)}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {formatKes(a.serviceFeeKes)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )
      ) : (
        /* Profile Management Tab */
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-heading text-xl font-bold text-slate-900">
            Update Contact Profile
          </h2>
          <p className="text-sm text-slate-600">
            Email: <strong>{user.email}</strong> (account identifier cannot be changed)
          </p>
          <div>
            <label
              htmlFor="prof-name"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="prof-phone"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="prof-dob"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Date of Birth
            </label>
            <input
              id="prof-dob"
              type="date"
              value={profileDob}
              onChange={(e) => setProfileDob(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {savingProfile ? "Saving..." : "Save Profile Changes"}
          </button>
        </form>
      )}

      {/* Detail Dialog */}
      {detailTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-sky-700 font-bold">
                  {detailTarget.referenceNo}
                </p>
                <h3 className="font-heading text-lg font-bold text-slate-900">
                  Appointment Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <dl className="space-y-2 text-sm text-slate-700">
              <p><strong>Service:</strong> {detailTarget.serviceName}</p>
              <p><strong>Doctor:</strong> {detailTarget.doctorName} ({detailTarget.doctorSpecialty})</p>
              <p><strong>When:</strong> {formatDateFriendly(detailTarget.appointmentDate)} at {formatTimeEat(detailTarget.appointmentTime)}</p>
              <p><strong>Fee:</strong> {formatKes(detailTarget.serviceFeeKes)} (Demo)</p>
              <p><strong>Status:</strong> <span className="capitalize font-semibold">{detailTarget.status}</span></p>
              {detailTarget.reasonForVisit && (
                <p><strong>Note:</strong> {detailTarget.reasonForVisit}</p>
              )}
            </dl>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.referenceNo} (${cancelTarget.serviceName} with ${cancelTarget.doctorName} on ${formatDateFriendly(cancelTarget.appointmentDate)} at ${formatTimeEat(cancelTarget.appointmentTime)})? The slot will be released for other patients.`
            : ""
        }
        confirmLabel="Yes, Cancel Appointment"
        cancelLabel="Keep Appointment"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Reschedule Modal */}
      <RescheduleModal
        open={Boolean(reschedTarget)}
        appointment={reschedTarget}
        onClose={() => setReschedTarget(null)}
        onSuccess={() => {
          setReschedTarget(null);
          showToast("Appointment rescheduled successfully.", "success");
          loadAppointments();
        }}
      />
    </div>
  );
}
