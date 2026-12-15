"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  HeartPulse,
  Menu,
  X,
  UserCircle,
  LogOut,
  ChevronDown,
  Info,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { getDashboardPathForRole } from "@/lib/constants_client";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/book", label: "Book Appointment" },
  { href: "/services", label: "Our Services" },
  { href: "/about", label: "About the Clinic" },
  { href: "/hci", label: "HCI Project" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200/90">
      {/* Subtle Academic Demonstration Strip */}
      <div className="bg-slate-900 text-slate-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span>
              <strong>Academic HCI Prototype</strong> — CarePoint Outpatient Clinic (Fictional demo data only; KES &amp; EAT)
            </span>
          </p>
          <Link
            href="/hci"
            className="text-sky-300 hover:text-white font-medium underline underline-offset-2 whitespace-nowrap"
          >
            View All 6 HCI Deliverables →
          </Link>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group"
          aria-label="CarePoint Outpatient Clinic Home"
        >
          <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-600 to-teal-600 text-white flex items-center justify-center shadow-sm group-hover:shadow transition-shadow">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading font-bold text-slate-900 text-base tracking-tight">
              CarePoint
            </span>
            <span className="text-[11px] font-medium text-teal-700">
              Outpatient Clinic
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-sky-50 text-sky-700"
                    : "text-slate-700 hover:text-sky-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Area */}
        <div className="hidden lg:flex items-center gap-2.5">
          {!loading && user ? (
            <div className="flex items-center gap-2">
              <Link
                href={getDashboardPathForRole(user.role)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <UserCircle className="h-4 w-4 text-teal-700" />
                <span>
                  {user.role === "admin"
                    ? "Admin"
                    : user.role === "receptionist"
                    ? "Reception"
                    : user.role === "doctor"
                    ? "Doctor"
                    : "My Dashboard"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 text-sm font-medium transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              <UserCircle className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5 shadow-lg">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-base font-medium ${
                isActive(item.href)
                  ? "bg-sky-50 text-sky-700"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-200 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href={getDashboardPathForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-semibold"
                >
                  <UserCircle className="h-5 w-5" />
                  <span>Open {user.role.toUpperCase()} Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white font-semibold"
              >
                <UserCircle className="h-5 w-5" />
                <span>Login / Register</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
