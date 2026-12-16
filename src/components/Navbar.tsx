"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  HeartPulse,
  Menu,
  X,
  UserCircle,
  LogOut,
  ChevronDown,
  Info,
  ExternalLink,
  Presentation,
  FileText,
  Users,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { GitHubIcon } from "./GitHubIcon";
import { getDashboardPathForRole } from "@/lib/constants_client";
import {
  DEFAULT_HCI_TEAM,
  HCI_DELIVERABLES,
  PROJECT_META,
} from "@/lib/constants";

type NavTeamMember = {
  slug: string;
  displayName: string;
  roleTitle: string;
  profileLinkPlaceholder: string;
  avatarColor: string;
  initials: string;
  avatarImage?: string;
};

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/book", label: "Book Appointment" },
  { href: "/services", label: "Our Services" },
  { href: "/about", label: "About the Clinic" },
  { href: "/company", label: "Our Company" },
  { href: "/hci", label: "HCI Project", menu: "hci" as const },
  { href: "/team", label: "Team", menu: "team" as const },
  { href: "/contact", label: "Contact" },
];

function getMemberGithubHref(profileLink: string): string {
  return profileLink.startsWith("http") ? profileLink : PROJECT_META.githubUrl;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"hci" | "team" | null>(null);
  const [mobileTeamOpen, setMobileTeamOpen] = useState(false);
  const [teamMembers, setTeamMembers] =
    useState<NavTeamMember[]>(DEFAULT_HCI_TEAM);

  useEffect(() => {
    let active = true;
    fetch("/api/hci/team")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.members && Array.isArray(data.members) && data.members.length > 0) {
          setTeamMembers(data.members);
        }
      })
      .catch(() => {
        // Keep DEFAULT_HCI_TEAM fallback if offline or DB unavailable
      });
    return () => {
      active = false;
    };
  }, []);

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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={PROJECT_META.presentationViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-white font-medium underline underline-offset-2 whitespace-nowrap"
            >
              <Presentation className="h-3 w-3" />
              <span>Presentation (.pptx)</span>
            </a>
            <a
              href={PROJECT_META.reportViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-white font-medium underline underline-offset-2 whitespace-nowrap"
            >
              <FileText className="h-3 w-3" />
              <span>Report (.docx)</span>
            </a>
            <a
              href={PROJECT_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-teal-300 hover:text-white font-medium underline underline-offset-2 whitespace-nowrap"
            >
              <GitHubIcon className="h-3 w-3" />
              <span>GitHub Repo</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <Link
              href="/hci"
              className="text-sky-300 hover:text-white font-medium underline underline-offset-2 whitespace-nowrap"
            >
              View All 6 HCI Deliverables →
            </Link>
          </div>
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

            if (item.menu === "team") {
              const isOpen = openMenu === "team";
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setOpenMenu("team")}
                  onMouseLeave={() => setOpenMenu(null)}
                  onFocus={() => setOpenMenu("team")}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setOpenMenu(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setOpenMenu(null);
                  }}
                >
                  <Link
                    href={item.href}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-sky-50 text-sky-700"
                        : "text-slate-700 hover:text-sky-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Link>

                  {isOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-80 z-50">
                      <div className="rounded-2xl bg-white border border-slate-200 shadow-xl p-3 space-y-2">
                        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                            <Users className="h-3.5 w-3.5" />
                            HCI Project Team
                          </span>
                          <Link
                            href="/team"
                            onClick={() => setOpenMenu(null)}
                            className="text-xs font-semibold text-sky-700 hover:underline inline-flex items-center gap-0.5"
                          >
                            All profiles
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>

                        <ul className="space-y-1.5" aria-label="Team members and GitHub links">
                          {teamMembers.map((member) => {
                            const githubHref = getMemberGithubHref(
                              member.profileLinkPlaceholder
                            );
                            return (
                              <li
                                key={member.slug}
                                className="flex items-center justify-between gap-2.5 rounded-xl p-2 hover:bg-slate-50 transition-colors"
                              >
                                <Link
                                  href={`/hci/part-1/${member.slug}`}
                                  onClick={() => setOpenMenu(null)}
                                  className="flex items-center gap-2.5 min-w-0 flex-1 group/member"
                                >
                                  <span
                                    className="h-9 w-9 rounded-xl text-white font-heading font-bold text-xs flex items-center justify-center shrink-0 shadow-xs overflow-hidden"
                                    style={{ backgroundColor: member.avatarColor }}
                                    aria-hidden="true"
                                  >
                                    {member.avatarImage ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={member.avatarImage}
                                        alt={member.displayName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      member.initials
                                    )}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-slate-900 group-hover/member:text-sky-700 truncate">
                                      {member.displayName}
                                    </span>
                                    <span className="block text-[11px] text-slate-500 truncate">
                                      {member.roleTitle}
                                    </span>
                                  </span>
                                </Link>

                                <a
                                  href={githubHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`${member.displayName} on GitHub (${githubHref})`}
                                  aria-label={`${member.displayName} GitHub link`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-sky-700 text-white text-xs font-semibold transition-colors shrink-0"
                                >
                                  <GitHubIcon className="h-3.5 w-3.5" />
                                  <span>GitHub</span>
                                  <ExternalLink className="h-3 w-3 opacity-80" />
                                </a>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between px-2">
                          <a
                            href={PROJECT_META.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-700"
                          >
                            <GitHubIcon className="h-3.5 w-3.5" />
                            <span>Project GitHub Repo</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <Link
                            href="/team"
                            onClick={() => setOpenMenu(null)}
                            className="text-xs font-semibold text-teal-700 hover:underline"
                          >
                            Team Overview
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (item.menu === "hci") {
              const isOpen = openMenu === "hci";
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setOpenMenu("hci")}
                  onMouseLeave={() => setOpenMenu(null)}
                  onFocus={() => setOpenMenu("hci")}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setOpenMenu(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setOpenMenu(null);
                  }}
                >
                  <Link
                    href={item.href}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-sky-50 text-sky-700"
                        : "text-slate-700 hover:text-sky-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Link>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 w-80 z-50">
                      <div className="rounded-2xl bg-white border border-slate-200 shadow-xl p-3 space-y-2.5">
                        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100">
                          <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                            HCI Deliverables &amp; Files
                          </span>
                          <Link
                            href="/hci"
                            onClick={() => setOpenMenu(null)}
                            className="text-xs font-semibold text-teal-700 hover:underline"
                          >
                            Overview →
                          </Link>
                        </div>

                        <div className="space-y-1">
                          <a
                            href={PROJECT_META.presentationViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-900 transition-colors"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Presentation className="h-4 w-4 text-teal-700 shrink-0" />
                              <span>CarePoint_HCI_Presentation (.pptx)</span>
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                          <a
                            href={PROJECT_META.reportViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 px-3 py-2 text-xs font-semibold text-sky-900 transition-colors"
                          >
                            <span className="inline-flex items-center gap-2">
                              <FileText className="h-4 w-4 text-sky-700 shrink-0" />
                              <span>CarePoint_HCI_Report (.docx)</span>
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        </div>

                        <div className="pt-1.5 border-t border-slate-100 grid grid-cols-2 gap-1">
                          {HCI_DELIVERABLES.map((d) => (
                            <Link
                              key={d.part}
                              href={d.slug}
                              onClick={() => setOpenMenu(null)}
                              className="rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-sky-700 font-medium truncate"
                              title={`${d.shortTitle}: ${d.title}`}
                            >
                              <span className="font-bold text-teal-700">{d.shortTitle}:</span>{" "}
                              {d.title.split("&")[0].trim()}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 xl:px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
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
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5 shadow-lg max-h-[80vh] overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            if (item.menu === "team") {
              return (
                <div key={item.href} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex-1 block px-3.5 py-2.5 rounded-xl text-base font-medium ${
                        isActive(item.href)
                          ? "bg-sky-50 text-sky-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileTeamOpen((prev) => !prev)}
                      aria-expanded={mobileTeamOpen}
                      aria-label="Toggle team members list"
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          mobileTeamOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                  {mobileTeamOpen && (
                    <div className="ml-3 pl-3 border-l-2 border-teal-200 space-y-1.5 py-1">
                      {teamMembers.map((member) => {
                        const githubHref = getMemberGithubHref(
                          member.profileLinkPlaceholder
                        );
                        return (
                          <div
                            key={member.slug}
                            className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
                          >
                            <Link
                              href={`/hci/part-1/${member.slug}`}
                              onClick={() => setMobileOpen(false)}
                              className="min-w-0 flex-1"
                            >
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {member.displayName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {member.roleTitle}
                              </p>
                            </Link>
                            <a
                              href={githubHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold shrink-0"
                            >
                              <GitHubIcon className="h-3.5 w-3.5" />
                              <span>GitHub</span>
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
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
            );
          })}

          {/* Mobile Document Viewer Links */}
          <div className="pt-2 space-y-1.5">
            <p className="px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Presentation &amp; Report
            </p>
            <a
              href={PROJECT_META.presentationViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-teal-50 text-teal-900 border border-teal-200 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <Presentation className="h-4 w-4 text-teal-700" />
                <span>CarePoint_HCI_Presentation (.pptx)</span>
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={PROJECT_META.reportViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sky-50 text-sky-900 border border-sky-200 text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-4 w-4 text-sky-700" />
                <span>CarePoint_HCI_Report (.docx)</span>
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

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
