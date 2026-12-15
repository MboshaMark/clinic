"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "./ToastProvider";

export function ContactFormClient() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
      } else {
        setSubmitted(true);
        showToast("Your inquiry has been logged in the demonstration database.", "success");
        setForm({ fullName: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch {
      setError("Network issue while sending inquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center space-y-3">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h2 className="font-heading text-2xl font-bold text-emerald-950">
          Inquiry Received
        </h2>
        <p className="text-sm text-emerald-900 max-w-md mx-auto">
          Thank you for reaching out. Your demonstration message has been saved
          in our prototype database. No real clinic staff will reply.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 inline-flex items-center justify-center rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 text-sm font-semibold"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
      noValidate
    >
      <div>
        <h2 className="font-heading font-bold text-xl text-slate-900">
          Send a General Inquiry
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Do not share sensitive medical symptoms or real personal records here.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800 flex items-start gap-2.5"
        >
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g., Jane Doe (Demo)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Email Address <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Phone Number (Optional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+254 7XX XXX XXX"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Subject <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g., Clinic hours question"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Message <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Write your non-emergency question here..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{loading ? "Sending..." : "Send Inquiry"}</span>
      </button>
    </form>
  );
}
