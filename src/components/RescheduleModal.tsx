"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Calendar, Loader2, Ban, AlertCircle } from "lucide-react";
import { formatDateFriendly, formatTimeShort, getTodayEat } from "@/lib/constants";

type SlotItem = { time: string; available: boolean; reason: string | null };

export function RescheduleModal({
  open,
  appointment,
  onClose,
  onSuccess,
}: {
  open: boolean;
  appointment: {
    id: number;
    referenceNo: string;
    doctorId: number;
    doctorName: string;
    appointmentDate: string;
    appointmentTime: string;
    patientName: string;
  } | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [isWorkingDay, setIsWorkingDay] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && appointment) {
      setDate(appointment.appointmentDate);
      setTime("");
      setError("");
    }
  }, [open, appointment]);

  const loadSlots = useCallback(async () => {
    if (!appointment || !date) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/availability?doctorId=${appointment.doctorId}&date=${date}&excludeId=${appointment.id}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (res.ok) {
        setIsWorkingDay(Boolean(data.isWorkingDay));
        setSlots(data.slots ?? []);
      }
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [appointment, date]);

  useEffect(() => {
    if (open && appointment && date) {
      loadSlots();
    }
  }, [open, appointment, date, loadSlots]);

  if (!open || !appointment) return null;

  const handleSave = async () => {
    if (!date || !time) {
      setError("Please select both a new date and an available time slot.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/appointments/${appointment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentDate: date,
          appointmentTime: time,
          status: "confirmed",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reschedule appointment.");
      } else {
        onSuccess();
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Reschedule · {appointment.referenceNo}
            </p>
            <h2
              id="reschedule-title"
              className="font-heading text-xl font-bold text-slate-900 mt-0.5"
            >
              Choose a New Date &amp; Time
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {appointment.patientName} with {appointment.doctorName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reschedule modal"
            className="p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800 flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="resched-date"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            New Date (EAT)
          </label>
          <input
            id="resched-date"
            type="date"
            min={getTodayEat()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setTime("");
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-800 mb-2">
            Available Time Slots ({formatDateFriendly(date)})
          </p>
          {loadingSlots ? (
            <div className="py-8 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
              Loading live slots...
            </div>
          ) : !isWorkingDay ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" />
              Doctor is off on this date. Pick another weekday.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
              {slots.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  onClick={() => setTime(s.time)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                    !s.available
                      ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through"
                      : time === s.time
                      ? "bg-sky-600 border-sky-600 text-white"
                      : "bg-white border-slate-200 text-slate-800 hover:border-teal-500"
                  }`}
                >
                  <span>{formatTimeShort(s.time)}</span>
                  {!s.available && (
                    <span className="block no-underline text-[10px] text-rose-600 flex items-center justify-center gap-0.5 mt-0.5">
                      <Ban className="h-2.5 w-2.5" /> Taken
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || !time}
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-sm font-semibold"
          >
            {saving ? "Saving..." : "Confirm New Slot"}
          </button>
        </div>
      </div>
    </div>
  );
}
