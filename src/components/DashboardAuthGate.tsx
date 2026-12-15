"use client";

import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";

export function DashboardAuthGate({
  requiredRole,
  currentRole,
}: {
  requiredRole: string;
  currentRole?: string;
}) {
  return (
    <div className="max-w-xl mx-auto my-16 px-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <span className="h-14 w-14 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mx-auto">
          <Lock className="h-7 w-7" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          {currentRole
            ? `Switch to ${requiredRole} Account`
            : `Sign in to View the ${requiredRole} Dashboard`}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          {currentRole
            ? `You are currently signed in as "${currentRole}". Please sign in using the ${requiredRole.toLowerCase()} demonstration account on the Login page to access this view.`
            : `This dashboard is protected by role-based demonstration authentication. Open the Login page and use the one-click ${requiredRole} demo button.`}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 text-sm font-semibold"
          >
            <ShieldCheck className="h-4 w-4" />
            Go to Login &amp; Demo Accounts
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
