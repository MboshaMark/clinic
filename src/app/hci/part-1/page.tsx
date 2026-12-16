import Link from "next/link";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { asc } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { TeamMembersClient } from "@/components/TeamMembersClient";
import { Target, AlertCircle, ArrowRight, HeartPulse, ExternalLink, FileText, Presentation } from "lucide-react";
import { HCI_DELIVERABLES, PROJECT_META, resolveHciTeamMember } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HciPart1Page() {
  const rawMembers = await db
    .select()
    .from(hciTeamMembers)
    .orderBy(asc(hciTeamMembers.id));
  const members = rawMembers.map(resolveHciTeamMember);

  const objectives = [
    "Replace handwritten appointment books, busy phone lines, and physical waiting queues with an intuitive online scheduling platform.",
    "Prevent appointment conflicts and double bookings through real-time availability validation in East Africa Time (EAT).",
    "Design a clear, inclusive interface suited to Kenyan outpatient patients with varying levels of digital literacy and mobile bandwidth.",
    "Provide tailored role-based appointment workflows for Patients, Receptionists, Doctors, and Administrators.",
    "Document the full HCI design process — problem investigation, requirements, design alternatives, prototyping, and evaluation.",
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 1: Project Home & Team Identity" },
        ]}
      />
      <HciSubnav />

      {/* Project Identity Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-600 to-teal-600 text-white flex items-center justify-center">
            <HeartPulse className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Deliverable 1 · Project Home &amp; Team Identity
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              CarePoint Outpatient Clinic
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Group &amp; Project Title
            </p>
            <p className="font-bold text-slate-900 mt-0.5">
              {PROJECT_META.groupName} · Clinic Appointment Booking System
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Industry &amp; Setting
            </p>
            <p className="font-bold text-slate-900 mt-0.5">
              Healthcare / Private Outpatient Clinic
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Location &amp; Currency
            </p>
            <p className="font-bold text-slate-900 mt-0.5">
              Kenya · Kenyan Shillings (KES)
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Time Zone &amp; Term
            </p>
            <p className="font-bold text-slate-900 mt-0.5">
              East Africa Time (EAT) · {PROJECT_META.term}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={PROJECT_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            GitHub Repository
          </a>
          <a
            href={PROJECT_META.reportDocxUrl}
            download={PROJECT_META.reportDownloadName}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 px-4 py-2 text-xs font-semibold transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            Download Report (.docx)
          </a>
          <a
            href={PROJECT_META.presentationPptxUrl}
            download={PROJECT_META.presentationDownloadName}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900 px-4 py-2 text-xs font-semibold transition-colors"
          >
            <Presentation className="h-3.5 w-3.5" />
            Download Presentation (.pptx)
          </a>
        </div>

        {/* Problem Overview & Objectives */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-5 rounded-2xl bg-sky-50 border border-sky-200 p-6 space-y-2.5">
            <h2 className="font-heading font-bold text-lg text-sky-950 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-sky-700" />
              Problem Being Addressed
            </h2>
            <p className="text-sm text-sky-900 leading-relaxed">
              Small private outpatient clinics often rely on manual paper
              registers, telephone-based scheduling, and walk-in queues. This
              leads to long waiting times, busy phone lines, accidental double
              bookings, missing confirmations, and unnecessary clinic trips just
              to book a visit. CarePoint Outpatient Clinic demonstrates how an
              accessible, human-centred web application can transform this
              experience.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
            <h2 className="font-heading font-bold text-lg text-slate-900 flex items-center gap-2">
              <Target className="h-5 w-5 text-teal-600" />
              Project Objectives
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="h-5 w-5 rounded-full bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Team Members */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Group Members &amp; Developer Profiles
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Meet the CarePoint HCI Group developers, their course roles,
              registration numbers, email contacts, and individual profile pages.
            </p>
          </div>
          <Link
            href="/team"
            className="text-sm font-semibold text-sky-700 hover:underline whitespace-nowrap"
          >
            Open Dedicated Team Page →
          </Link>
        </div>
        <TeamMembersClient initialMembers={members} />
      </section>

      {/* Quick Links to All 6 Deliverables */}
      <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-xl font-bold text-slate-900">
          Links to All Six HCI Deliverables
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {HCI_DELIVERABLES.map((item) => (
            <Link
              key={item.part}
              href={item.slug}
              className="rounded-xl bg-white border border-slate-200 hover:border-sky-400 px-4 py-3 flex items-center justify-between gap-2 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-teal-700">{item.shortTitle}</p>
                <p className="font-heading font-semibold text-sm text-slate-900 truncate">
                  {item.title}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
