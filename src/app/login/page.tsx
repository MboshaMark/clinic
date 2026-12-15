"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Stethoscope,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { getDashboardPathForRole } from "@/lib/constants_client";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setError("");
    if (!loginEmail.trim() || !loginPass) {
      setError("Please enter both your email address and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed. Please check your credentials.");
      } else {
        setUser(data.user);
        showToast(`Welcome back, ${data.user.fullName}!`, "success");
        router.push(getDashboardPathForRole(data.user.role));
        router.refresh();
      }
    } catch {
      setError("Unable to reach the server. Please check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const roleIcon = (role: string) => {
    switch (role) {
      case "receptionist":
        return <ClipboardList className="h-4 w-4 text-teal-700" />;
      case "doctor":
        return <Stethoscope className="h-4 w-4 text-sky-700" />;
      case "admin":
        return <LayoutDashboard className="h-4 w-4 text-slate-700" />;
      default:
        return <UserCheck className="h-4 w-4 text-emerald-700" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: "Login" }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 sm:p-9 shadow-sm">
          <div className="mb-6">
            <span className="inline-block rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-semibold text-sky-800 mb-3">
              CarePoint Portal
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              Sign in to your account
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Access your appointments, reschedule visits, or open your clinic
              staff dashboard.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800 flex items-start gap-2.5"
            >
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Unable to sign in</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-sky-700 hover:text-sky-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 pl-4 pr-11 py-2.5 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-3 text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New patient?{" "}
            <Link
              href="/register"
              className="font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2"
            >
              Create a demo patient account
            </Link>
          </p>
        </div>

        {/* Role-based Demo Accounts */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-heading font-bold text-lg text-slate-900">
                  Demonstration Accounts (All 4 Roles)
                </h2>
                <p className="text-xs text-slate-600">
                  Use these fictional accounts to explore Patient, Receptionist, Doctor &amp; Admin dashboards.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1">
              {DEMO_ACCOUNTS.map((acct) => (
                <div
                  key={acct.role}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-sky-300 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      {roleIcon(acct.role)}
                      <span className="font-heading font-bold text-sm text-slate-900">
                        {acct.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{acct.name}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {acct.email} · Password: {acct.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acct.email);
                      setPassword(acct.password);
                      performLogin(acct.email, acct.password);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-600 hover:text-white text-sky-800 border border-sky-200 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Sign in as {acct.role.charAt(0).toUpperCase() + acct.role.slice(1)}
                  </button>
                </div>
              ))}
            </div>

            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <strong>Academic Prototype Notice:</strong> All credentials above
              are fictional test accounts. Do not reuse real personal passwords or
              submit authentic health records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
