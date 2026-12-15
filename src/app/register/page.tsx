"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    password: "",
    confirmPassword: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errs.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (form.phone.trim().length < 7) {
      errs.phone = "Enter a phone number (e.g., +254 712 345 678).";
    }
    if (form.password.length < 8) {
      errs.password = "Password must be at least 8 characters.";
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          dateOfBirth: form.dateOfBirth,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
      } else {
        setUser(data.user);
        showToast("Account created! Welcome to CarePoint Outpatient Clinic.", "success");
        router.push("/dashboard/patient");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: "Login", href: "/login" },
          { label: "Patient Registration" },
        ]}
      />

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-9 shadow-sm">
        <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800 mb-3">
          Academic Prototype — Fictional Data Only
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          Create a Patient Account
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          Register with fictional test details to book, track, reschedule, or
          cancel outpatient appointments.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800 flex items-start gap-2.5"
          >
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="reg-name"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g., Wanjiru Kariuki (Demo)"
              aria-invalid={Boolean(fieldErrors.fullName)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.fullName && (
              <p className="text-xs text-rose-700 mt-1">{fieldErrors.fullName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Email Address <span className="text-rose-600">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="demo@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.email && (
                <p className="text-xs text-rose-700 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Phone Number (Kenya) <span className="text-rose-600">*</span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+254 712 000 000"
                aria-invalid={Boolean(fieldErrors.phone)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.phone && (
                <p className="text-xs text-rose-700 mt-1">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-dob"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Date of Birth (Optional)
            </label>
            <input
              id="reg-dob"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="w-full rounded-xl border border-slate-300 pl-4 pr-10 py-2.5 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 p-1"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p className="text-xs text-rose-700 mt-1">{fieldErrors.password}</p>
              ) : form.password.length >= 8 ? (
                <p className="text-xs text-emerald-700 mt-1 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Meets length requirement
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Confirm Password <span className="text-rose-600">*</span>
              </label>
              <input
                id="reg-confirm"
                type={showPass ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                placeholder="Re-enter password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-rose-700 mt-1">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-3 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>{loading ? "Creating account..." : "Create Account"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
