"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please enter a valid email address.");
      } else {
        setInfoMsg(data.message);
        if (data.demoResetToken) {
          setDemoCode(data.demoResetToken);
          setToken(data.demoResetToken);
        }
        setStep(2);
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
      } else {
        setStep(3);
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: "Login", href: "/login" },
          { label: "Password Recovery" },
        ]}
      />

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-9 shadow-sm space-y-5">
        <span className="h-12 w-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center">
          <KeyRound className="h-6 w-6" />
        </span>

        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Recover Your Password
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Follow these steps to reset your demonstration account password.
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

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label
                htmlFor="fp-email"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Registered Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient.demo@carepoint.example"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-3 text-sm font-semibold disabled:opacity-60"
            >
              {loading ? "Generating Code..." : "Send Recovery Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-900 space-y-1">
              <p>{infoMsg}</p>
              {demoCode && (
                <p className="font-mono text-sm font-bold text-sky-950 pt-1">
                  Demo Recovery Code: {demoCode}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="fp-token"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Recovery Code
              </label>
              <input
                id="fp-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="CP-RST-XXXXXX"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label
                htmlFor="fp-newpass"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="fp-newpass"
                  type={showPass ? "text" : "password"}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-300 pl-4 pr-10 py-2.5 text-sm"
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
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <h2 className="font-heading font-bold text-lg text-emerald-950">
              Password Updated
            </h2>
            <p className="text-sm text-emerald-800">
              Your password has been successfully updated. You can now sign in.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-700 text-white px-5 py-2.5 text-sm font-semibold hover:bg-emerald-800"
            >
              Return to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
