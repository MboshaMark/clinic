"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar,
  UserCheck,
  AlertCircle,
  Printer,
  Download,
  CheckCircle2,
  Loader2,
  Phone,
  Edit3,
  Copy,
  Ban,
} from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import {
  addDaysEat,
  formatDateFriendly,
  formatKes,
  formatTimeEat,
  formatTimeShort,
  getTodayEat,
} from "@/lib/constants";

type ServiceItem = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  feeKes: number;
  iconName: string;
};

type DoctorItem = {
  id: number;
  fullName: string;
  specialty: string;
  qualifications: string;
  bio: string;
  avatarUrl: string;
  availableDays: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  isAvailable: boolean;
};

type SlotItem = {
  time: string;
  available: boolean;
  reason: string | null;
};

type ConfirmationRecord = {
  id: number;
  referenceNo: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  serviceName: string;
  serviceFeeKes: number;
  serviceDurationMinutes: number;
  doctorName: string;
  doctorSpecialty: string;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  reasonForVisit?: string;
};

const STEP_LABELS = [
  { num: 1, short: "Service", title: "Select a Medical Service" },
  { num: 2, short: "Doctor", title: "Choose an Available Doctor" },
  { num: 3, short: "Date", title: "Select an Appointment Date (EAT)" },
  { num: 4, short: "Time", title: "Choose an Available Time Slot" },
  { num: 5, short: "Details", title: "Enter Patient Information" },
  { num: 6, short: "Review", title: "Review Appointment Details" },
  { num: 7, short: "Confirmed", title: "Booking Confirmation" },
];

export function BookingWizardClient({
  services,
  doctors,
}: {
  services: ServiceItem[];
  doctors: DoctorItem[];
}) {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<number>(1);
  const previousStep = useRef(step);
  const wizardRef = useRef<HTMLDivElement>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    addDaysEat(getTodayEat(), 1)
  );
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [reasonForVisit, setReasonForVisit] = useState("");

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [isWorkingDay, setIsWorkingDay] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationRecord | null>(null);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    wizardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step]);

  // Pre-select query params (?service=slug & ?doctorId=num)
  useEffect(() => {
    const svcSlug = searchParams.get("service");
    const docIdParam = searchParams.get("doctorId");
    if (svcSlug) {
      const match = services.find((s) => s.slug === svcSlug);
      if (match) setSelectedServiceId(match.id);
    }
    if (docIdParam) {
      const num = Number(docIdParam);
      if (doctors.some((d) => d.id === num)) {
        setSelectedDoctorId(num);
      }
    }
  }, [searchParams, services, doctors]);

  // Pre-fill logged-in patient info
  useEffect(() => {
    if (user && !patientName) {
      setPatientName(user.fullName);
      setPatientEmail(user.email);
      setPatientPhone(user.phone || "");
    }
  }, [user, patientName]);

  const selectedService = services.find((s) => s.id === selectedServiceId) || null;
  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) || null;

  const fetchSlots = useCallback(async () => {
    if (!selectedDoctorId || !selectedDate) return;
    setSlotsLoading(true);
    setSubmitError("");
    try {
      const res = await fetch(
        `/api/availability?doctorId=${selectedDoctorId}&date=${selectedDate}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (res.ok) {
        setIsWorkingDay(Boolean(data.isWorkingDay));
        setSlots(data.slots ?? []);
        // Clear selection if slot became unavailable
        if (selectedTime) {
          const match = (data.slots ?? []).find(
            (sl: SlotItem) => sl.time === selectedTime && sl.available
          );
          if (!match) setSelectedTime("");
        }
      } else {
        setSlots([]);
        showToast(data.error || "Could not load time slots.", "error");
      }
    } catch {
      showToast("Network issue while checking availability.", "error");
    } finally {
      setSlotsLoading(false);
    }
  }, [selectedDoctorId, selectedDate, selectedTime, showToast]);

  useEffect(() => {
    if (step === 4 && selectedDoctorId && selectedDate) {
      fetchSlots();
    }
  }, [step, selectedDoctorId, selectedDate, fetchSlots]);

  const quickDates = Array.from({ length: 7 }, (_, i) =>
    addDaysEat(getTodayEat(), i)
  );

  const validateDetails = () => {
    const errs: Record<string, string> = {};
    if (patientName.trim().length < 2) {
      errs.patientName = "Please enter the patient's full name (at least 2 characters).";
    }
    if (patientPhone.trim().length < 7) {
      errs.patientPhone = "Please enter a reachable phone number (e.g., +254 712 345 678).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      errs.patientEmail = "Please enter a valid email address for your booking reference.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirmBooking = async () => {
    if (!selectedServiceId || !selectedDoctorId || !selectedDate || !selectedTime) {
      setSubmitError("Missing required appointment selection. Please review Steps 1–4.");
      return;
    }
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          doctorId: selectedDoctorId,
          appointmentDate: selectedDate,
          appointmentTime: selectedTime,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          patientEmail: patientEmail.trim(),
          reasonForVisit: reasonForVisit.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(
          data.error || "Could not complete your booking. Please try again."
        );
        showToast(data.error || "Booking conflict occurred.", "error");
        if (res.status === 409) {
          // Refresh live slots so user recovers easily
          await fetchSlots();
        }
      } else {
        setConfirmation(data.appointment);
        setStep(7);
        showToast(
          `Appointment confirmed! Reference: ${data.appointment.referenceNo}`,
          "success"
        );
      }
    } catch {
      setSubmitError(
        "A network error prevented confirmation. Please retry — no duplicate booking has been made."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const downloadConfirmationSlip = () => {
    if (!confirmation) return;
    const text = [
      "====================================================",
      "  CAREPOINT OUTPATIENT CLINIC — BOOKING CONFIRMATION",
      "  (Academic HCI Demonstration Prototype — Fictional)",
      "====================================================",
      "",
      `Reference Number : ${confirmation.referenceNo}`,
      `Status           : ${confirmation.status.toUpperCase()}`,
      `Patient Name     : ${confirmation.patientName}`,
      `Phone            : ${confirmation.patientPhone}`,
      `Email            : ${confirmation.patientEmail}`,
      "",
      `Medical Service  : ${confirmation.serviceName}`,
      `Consultation Fee : ${formatKes(confirmation.serviceFeeKes)} (Demo — Pay at clinic)`,
      `Duration         : Approx. ${confirmation.serviceDurationMinutes} minutes`,
      `Doctor           : ${confirmation.doctorName} (${confirmation.doctorSpecialty})`,
      `Date             : ${formatDateFriendly(confirmation.appointmentDate)} (${confirmation.appointmentDate})`,
      `Time             : ${formatTimeEat(confirmation.appointmentTime)}`,
      confirmation.reasonForVisit ? `Visit Note       : ${confirmation.reasonForVisit}` : "",
      "",
      "Location: Plot 42, Argwings Kodhek Road, Kilimani, Nairobi, Kenya",
      "Please arrive 10 minutes before your scheduled appointment.",
      "====================================================",
    ]
      .filter((line) => line !== "")
      .join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CarePoint-Booking-${confirmation.referenceNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Confirmation slip downloaded.", "success");
  };

  const copyReference = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.referenceNo);
      showToast("Reference number copied to clipboard.", "success");
    } catch {
      showToast("Copy unavailable in this browser.", "info");
    }
  };

  const resetWizard = () => {
    setStep(1);
    setSelectedTime("");
    setReasonForVisit("");
    setSubmitError("");
    setConfirmation(null);
  };

  return (
    <div ref={wizardRef} className="space-y-6 scroll-mt-28">
      {/* Stepper Progress Bar (Visibility of System Status) */}
      <div className="no-print bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Step {step} of 7
          </p>
          <p className="text-xs font-medium text-slate-600">
            {STEP_LABELS[step - 1]?.title}
          </p>
        </div>
        <ol className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Booking progress">
          {STEP_LABELS.map((s) => {
            const done = step > s.num || (step === 7 && s.num === 7);
            const active = step === s.num;
            return (
              <li key={s.num} className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={s.num > step || step === 7}
                  onClick={() => {
                    if (s.num < step && step !== 7) setStep(s.num);
                  }}
                  aria-current={active ? "step" : undefined}
                  className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done
                      ? "bg-teal-600 text-white"
                      : active
                      ? "bg-sky-600 text-white ring-4 ring-sky-100"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {done && s.num < 7 ? <Check className="h-4 w-4" /> : s.num}
                </button>
                <span
                  className={`hidden sm:block text-[11px] font-medium truncate max-w-full ${
                    active ? "text-sky-800 font-semibold" : "text-slate-500"
                  }`}
                >
                  {s.short}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Main Step Card */}
      <div className="print-container bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm">
        {/* Global Conflict/Error Banner with Recovery */}
        {submitError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Could not confirm slot</p>
                <p>{submitError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitError("");
                setStep(4);
              }}
              className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Pick Another Time Slot
            </button>
          </div>
        )}

        {/* STEP 1: Select Medical Service */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                1. Select a Medical Service
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Choose the outpatient service you need. Fees are shown in Kenyan
                Shillings (KES) and paid at the clinic after your visit.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((svc) => {
                const selected = selectedServiceId === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedServiceId(svc.id)}
                    className={`text-left rounded-2xl border-2 p-5 transition-all flex items-start gap-4 ${
                      selected
                        ? "border-sky-600 bg-sky-50/60 shadow-sm"
                        : "border-slate-200 hover:border-sky-300 bg-white"
                    }`}
                  >
                    <span
                      className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                        selected
                          ? "bg-sky-600 text-white"
                          : "bg-sky-50 text-sky-700"
                      }`}
                    >
                      <ServiceIcon name={svc.iconName} className="h-5 w-5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading font-bold text-slate-900 text-base">
                          {svc.name}
                        </h3>
                        {selected && (
                          <span className="h-5 w-5 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {svc.description}
                      </p>
                      <div className="flex items-center gap-4 mt-3 text-xs font-semibold">
                        <span className="text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                          {formatKes(svc.feeKes)}
                        </span>
                        <span className="text-slate-600 inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {svc.durationMinutes} mins
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={!selectedServiceId}
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                <span>Continue to Doctor Selection</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Choose Doctor */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                2. Choose an Available Doctor
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Selected service:{" "}
                <strong className="text-slate-900">{selectedService?.name}</strong>{" "}
                ({selectedService ? formatKes(selectedService.feeKes) : ""})
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map((doc) => {
                const selected = selectedDoctorId === doc.id;
                const disabled = !doc.isAvailable;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedDoctorId(doc.id);
                      setSelectedTime("");
                    }}
                    className={`text-left rounded-2xl border-2 p-4 transition-all flex gap-4 items-center ${
                      disabled
                        ? "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                        : selected
                        ? "border-sky-600 bg-sky-50/60 shadow-sm"
                        : "border-slate-200 hover:border-sky-300 bg-white"
                    }`}
                  >
                    <img
                      src={doc.avatarUrl}
                      alt={doc.fullName}
                      className="h-20 w-20 rounded-xl object-cover object-top shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading font-bold text-slate-900 text-base">
                          {doc.fullName}
                        </h3>
                        {selected && (
                          <span className="h-5 w-5 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-sky-700 mt-0.5">
                        {doc.specialty}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {doc.qualifications}
                      </p>
                      <p className="text-xs text-teal-700 font-medium mt-1.5">
                        {disabled
                          ? "Currently unavailable for booking"
                          : `Hours: ${doc.startTime}–${doc.endTime} EAT`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={!selectedDoctorId}
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white px-6 py-3 text-sm font-semibold"
              >
                <span>Continue to Date</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Select Appointment Date */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                3. Select an Appointment Date
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Booking with <strong className="text-slate-900">{selectedDoctor?.fullName}</strong>.
                All dates follow East Africa Time (EAT, UTC+3).
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Quick Upcoming Dates
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {quickDates.map((d) => {
                  const active = selectedDate === d;
                  const [y, m, day] = d.split("-").map(Number);
                  const dt = new Date(Date.UTC(y, m - 1, day));
                  const weekday = dt.toLocaleDateString("en-KE", {
                    weekday: "short",
                    timeZone: "UTC",
                  });
                  const monthShort = dt.toLocaleDateString("en-KE", {
                    month: "short",
                    timeZone: "UTC",
                  });
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedDate(d);
                        setSelectedTime("");
                      }}
                      className={`rounded-2xl border-2 p-3 text-center transition-all ${
                        active
                          ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                          : "border-slate-200 bg-white hover:border-sky-300 text-slate-800"
                      }`}
                    >
                      <p className={`text-[11px] font-semibold uppercase ${active ? "text-sky-100" : "text-slate-500"}`}>
                        {weekday}
                      </p>
                      <p className="font-heading text-xl font-bold my-0.5">{day}</p>
                      <p className={`text-[11px] ${active ? "text-sky-100" : "text-slate-500"}`}>
                        {monthShort}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="max-w-xs">
              <label
                htmlFor="booking-date-input"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Or pick any future date:
              </label>
              <input
                id="booking-date-input"
                type="date"
                min={getTodayEat()}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime("");
                }}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={!selectedDate}
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white px-6 py-3 text-sm font-semibold"
              >
                <span>View Available Time Slots</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Display Available Time Slots */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                  4. Pick an Available Time Slot
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  <strong className="text-slate-900">{selectedDoctor?.fullName}</strong> ·{" "}
                  {formatDateFriendly(selectedDate)} (EAT)
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-3 w-3 rounded border border-slate-300 bg-white inline-block" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-3 w-3 rounded bg-slate-200 inline-block" />
                  Unavailable / Booked
                </span>
              </div>
            </div>

            {slotsLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin text-sky-600" />
                <p className="text-sm">Checking real-time doctor availability...</p>
              </div>
            ) : !isWorkingDay ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-center space-y-2">
                <Calendar className="h-8 w-8 text-amber-600 mx-auto" />
                <p className="font-heading font-bold text-amber-950">
                  Doctor is not scheduled on {formatDateFriendly(selectedDate)}
                </p>
                <p className="text-sm text-amber-800">
                  Please go back and pick another date (e.g., a weekday Monday–Friday).
                </p>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="mt-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-sm font-semibold"
                >
                  Choose Another Date
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {slots.map((slot) => {
                  const active = selectedTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      aria-pressed={active}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`rounded-xl border-2 px-3 py-3 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                        !slot.available
                          ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed line-through"
                          : active
                          ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/40"
                      }`}
                    >
                      <span className="font-heading font-bold text-sm">
                        {formatTimeShort(slot.time)}
                      </span>
                      {!slot.available ? (
                        <span className="no-underline text-[10px] font-semibold uppercase tracking-wide inline-flex items-center gap-1 text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded mt-0.5">
                          <Ban className="h-2.5 w-2.5" />
                          {slot.reason || "Booked"}
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-medium ${
                            active ? "text-sky-100" : "text-teal-700"
                          }`}
                        >
                          Available
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Lunch break (1:00 PM – 2:00 PM EAT) is excluded automatically.
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={!selectedTime}
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white px-6 py-3 text-sm font-semibold"
              >
                <span>Enter Patient Details</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Enter Patient Details */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                5. Enter Basic Patient Information
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Use fictional details for this academic demonstration. Do not
                enter sensitive medical history or real personal IDs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label
                  htmlFor="bp-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Patient Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="bp-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Amina Mwangi (Demo)"
                  aria-invalid={Boolean(formErrors.patientName)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
                />
                {formErrors.patientName && (
                  <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {formErrors.patientName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bp-phone"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Contact Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="bp-phone"
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  aria-invalid={Boolean(formErrors.patientPhone)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
                />
                {formErrors.patientPhone && (
                  <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {formErrors.patientPhone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bp-email"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Email Address (for confirmation){" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="bp-email"
                  type="email"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="patient.demo@carepoint.example"
                  aria-invalid={Boolean(formErrors.patientEmail)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
                />
                {formErrors.patientEmail && (
                  <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {formErrors.patientEmail}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="bp-reason"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Brief Visit Reason (Optional — Non-diagnostic)
                </label>
                <textarea
                  id="bp-reason"
                  rows={3}
                  value={reasonForVisit}
                  onChange={(e) => setReasonForVisit(e.target.value)}
                  placeholder="e.g., Routine annual check-up or general outpatient visit (keep fictional)"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateDetails()) setStep(6);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 text-sm font-semibold"
              >
                <span>Review Appointment</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: Review Appointment Details */}
        {step === 6 && selectedService && selectedDoctor && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                6. Review Appointment Details
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Please double-check everything carefully before confirming your
                booking. You may edit any section below.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 divide-y divide-slate-200">
              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Medical Service
                  </p>
                  <p className="font-heading font-bold text-slate-900 text-base mt-0.5">
                    {selectedService.name}
                  </p>
                  <p className="text-sm text-teal-800 font-semibold mt-0.5">
                    {formatKes(selectedService.feeKes)} · Approx.{" "}
                    {selectedService.durationMinutes} mins
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
              </div>

              <div className="p-5 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedDoctor.avatarUrl}
                    alt={selectedDoctor.fullName}
                    className="h-12 w-12 rounded-xl object-cover object-top"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Doctor
                    </p>
                    <p className="font-heading font-bold text-slate-900 text-base">
                      {selectedDoctor.fullName}
                    </p>
                    <p className="text-xs text-slate-600">{selectedDoctor.specialty}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
              </div>

              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Date &amp; Time (East Africa Time)
                  </p>
                  <p className="font-heading font-bold text-slate-900 text-base mt-0.5">
                    {formatDateFriendly(selectedDate)} at {formatTimeEat(selectedTime)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
              </div>

              <div className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-0.5 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Patient Information
                  </p>
                  <p className="font-bold text-slate-900">{patientName}</p>
                  <p className="text-slate-600">{patientPhone}</p>
                  <p className="text-slate-600">{patientEmail}</p>
                  {reasonForVisit && (
                    <p className="text-slate-600 pt-1">
                      <span className="font-medium text-slate-800">Note:</span>{" "}
                      {reasonForVisit}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 text-xs text-teal-900">
              No online payment is charged. Please arrive 10 minutes before your
              appointment. Need assistance? Call our demo reception desk at +254
              700 000 120.
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-7 py-3 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Confirming Appointment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Confirm Booking</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: Confirmation Screen */}
        {step === 7 && confirmation && (
          <div className="space-y-6">
            <div className="text-center space-y-2 pb-4 border-b border-slate-100">
              <span className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Appointment Confirmed
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                You&rsquo;re All Set, {confirmation.patientName.split(" ")[0]}!
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                Your outpatient appointment is saved in our demonstration clinic
                schedule. Keep your reference number below for check-in.
              </p>
            </div>

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  Appointment Reference Number
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
                  {confirmation.referenceNo}
                </p>
              </div>
              <button
                type="button"
                onClick={copyReference}
                className="no-print inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-sky-300 px-4 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Reference
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Patient Name
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {confirmation.patientName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </dt>
                <dd className="mt-0.5">
                  <span className="inline-flex items-center rounded-full bg-teal-100 text-teal-900 px-2.5 py-0.5 text-xs font-bold capitalize">
                    {confirmation.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Selected Service
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {confirmation.serviceName}
                </dd>
                <dd className="text-xs text-slate-600">
                  {formatKes(confirmation.serviceFeeKes)} ·{" "}
                  {confirmation.serviceDurationMinutes} mins
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Doctor
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {confirmation.doctorName}
                </dd>
                <dd className="text-xs text-slate-600">
                  {confirmation.doctorSpecialty}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Appointment Date
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {formatDateFriendly(confirmation.appointmentDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Appointment Time
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {formatTimeEat(confirmation.appointmentTime)}
                </dd>
              </div>
            </dl>

            <div className="no-print flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-sm font-semibold"
              >
                <Printer className="h-4 w-4" />
                Print Confirmation
              </button>
              <button
                type="button"
                onClick={downloadConfirmationSlip}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-5 py-2.5 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Download Slip (.txt)
              </button>
              <Link
                href={user ? "/dashboard/patient" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 text-sm font-semibold"
              >
                <UserCheck className="h-4 w-4" />
                {user ? "View My Dashboard" : "Sign in to Manage"}
              </Link>
              <button
                type="button"
                onClick={resetWizard}
                className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 px-5 py-2.5 text-sm font-semibold"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Human Support Escalation Strip */}
      <div className="no-print rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <p className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-teal-700 shrink-0" />
          <span>
            Having trouble booking online? Ask a receptionist to book for you at{" "}
            <strong>+254 700 000 120</strong> (Mon–Fri, 8:00 AM–6:00 PM EAT).
          </span>
        </p>
        <Link href="/contact" className="font-semibold text-sky-700 hover:underline whitespace-nowrap">
          Contact Support →
        </Link>
      </div>
    </div>
  );
}
