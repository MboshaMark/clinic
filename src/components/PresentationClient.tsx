"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  LayoutGrid,
  Presentation,
  CheckCircle2,
  Download,
  FileText,
} from "lucide-react";
import { PROJECT_META } from "@/lib/constants";

type Slide = {
  num: number;
  title: string;
  tag: string;
  bullets: string[];
  highlight?: string;
};

export function PresentationClient({
  counts,
}: {
  counts: {
    services: number;
    doctors: number;
    appointments: number;
    evaluationEntries: number;
  };
}) {
  const [mode, setMode] = useState<"deck" | "report">("deck");
  const [index, setIndex] = useState(0);

  const slides: Slide[] = [
    {
      num: 1,
      tag: "Introduction",
      title: "CarePoint Outpatient Clinic — Appointment Booking System",
      bullets: [
        `HCI Semester Group Project (${PROJECT_META.term}) · Group: Mark Mbosha (SCT221-0252/2023), Fuad Mohamed (SCT2210-0226/2023), Jonathan Njuki (SCT221-0376/2023).`,
        "Academic HCI prototype tailored for a small private outpatient clinic in Nairobi, Kenya, localized to KES and EAT (UTC+3).",
        `Live deployment: clinic-lyart-eight.vercel.app · Source: github.com/MboshaMark/clinic.`,
      ],
      highlight: `Live Prototype Database: ${counts.services} Services · ${counts.doctors} Doctors · ${counts.appointments} Fictional Demo Appointments`,
    },
    {
      num: 2,
      tag: "Problem Statement",
      title: "Why Manual Outpatient Scheduling Fails Patients & Staff",
      bullets: [
        "Long waiting room queues caused by unpredictable walk-in arrival spikes.",
        "Busy clinic phone lines during peak morning hours with no self-service fallback.",
        "Double bookings and lost records from handwritten paper registers.",
        "Lack of immediate booking confirmations or easy online rescheduling.",
      ],
    },
    {
      num: 3,
      tag: "Target Users",
      title: "Primary Users & Secondary Stakeholders",
      bullets: [
        "Primary: Outpatient individuals, parents booking paediatric visits, and clinic receptionists.",
        "Secondary: Outpatient doctors, clinic administrators, caregivers, and IT support.",
        "Designed explicitly for mobile-first users, slower data connections, and mixed digital literacy.",
      ],
    },
    {
      num: 4,
      tag: "Project Objectives",
      title: "Core Goals Driving Our Design",
      bullets: [
        "Replace phone bottlenecks and paper logs with calm, self-service online booking.",
        "Enforce zero double bookings with real-time slot validation and confirmation receipts.",
        "Provide dedicated appointment-only dashboards for Patient, Receptionist, Doctor, and Admin.",
        "Demonstrate accessible, ethical, WCAG 2.1 AA friendly human-centred software engineering.",
      ],
    },
    {
      num: 5,
      tag: "Requirements Summary",
      title: "15 Prioritized System Requirements (Part 2)",
      bullets: [
        "Functional: Auth + password recovery, 7-step booking, slot locking, printable receipt, 4 role dashboards.",
        "Usability: <3-minute booking target, progress stepper, confirmation dialogs, plain-language error recovery.",
        "Accessibility (3+): WCAG AA contrast, full keyboard navigation with visible focus rings, large touch targets.",
        "Ethical & Privacy (2+): Fictional demo data only, bcrypt password hashing, NO diagnoses or prescriptions.",
      ],
    },
    {
      num: 6,
      tag: "Design Alternatives",
      title: "Three Distinct Booking Paradigms Evaluated (Part 3)",
      bullets: [
        "Alternative 1: Simple Step-by-Step Guided Wizard — Score: 33 / 35 ★",
        "Alternative 2: Full Interactive Calendar Matrix — Score: 23 / 35",
        "Alternative 3: Authenticated Dashboard-First Workspace — Score: 26 / 35",
      ],
      highlight: "Low-fidelity wireframes and full HCI comparison matrix are documented in Part 3.",
    },
    {
      num: 7,
      tag: "Selected Design & Justification",
      title: "Why Step-by-Step + Optional Role Dashboards Won",
      bullets: [
        "Lowest cognitive load for anxious, elderly, or first-time mobile patients.",
        "Best WCAG keyboard/screen-reader tab order and small-screen responsiveness.",
        "Instant inline validation at each step prevents cascading form errors.",
        "Paired with Alternative 3's dashboards post-login to accelerate repeat visits and staff workflows.",
      ],
    },
    {
      num: 8,
      tag: "System Prototype",
      title: "Interactive Full-Stack Implementation (Part 4)",
      bullets: [
        "Tech stack: Next.js App Router, TypeScript, Tailwind CSS, Lucide, Recharts, Drizzle + PostgreSQL.",
        "6+ core screens: Homepage, Login/Register/Reset, 7-step Booking Wizard, Confirmation, 4 Dashboards.",
        "Atomic unique database index guarantees conflict-free booking with friendly HTTP 409 recovery.",
        "Printable confirmation slip + downloadable .txt receipt + human reception desk escalation.",
      ],
    },
    {
      num: 9,
      tag: "Evaluation Methodology",
      title: "Activity 5 Proposed Evaluation Plan",
      bullets: [
        "Method 1: Moderated think-aloud Usability Testing (4 tasks across Patient, Receptionist & Doctor).",
        "Method 2: Expert Heuristic Evaluation against Nielsen's 10 Usability Heuristics (severity 0–4).",
        "Method 3: WCAG 2.1 AA Accessibility Audit (contrast, keyboard, zoom, mobile touch).",
        "Target metrics: ≥90% completion, ≤3 min booking time, 0 double bookings, ≥4.0/5 ease score.",
      ],
    },
    {
      num: 10,
      tag: "Evaluation Status",
      title: "Evaluation Status — Part 5 Logbook",
      bullets: [
        `Testing has not yet been recorded: the Part 5 logbook currently has ${counts.evaluationEntries} entries.`,
        "No participant data or evaluation results have been invented.",
        "Next: run the planned sessions with consenting participants and log completion rates, booking times, and ease ratings.",
        "Then: fix severity 3–4 usability or accessibility issues first and record each verified change in Part 5.",
      ],
      highlight: "Update live findings anytime in Deliverable 5 (/hci/part-5).",
    },
    {
      num: 11,
      tag: "Challenges Encountered",
      title: "Key Design & Engineering Challenges",
      bullets: [
        "Balancing low-friction guest booking with full account-based appointment management.",
        "Preventing race conditions when two users attempt to confirm the same EAT time slot.",
        "Keeping complex scheduling views readable on narrow mobile phones for low-digital-literacy users.",
        "Maintaining strict ethical boundaries (excluding clinical diagnosis and real patient records).",
      ],
    },
    {
      num: 12,
      tag: "Recommendations & Conclusion",
      title: "Future Roadmap & Academic Summary",
      bullets: [
        "Complete formal testing in Part 5 with consenting Kenyan clinic patients and receptionists.",
        "Future production roadmap: SMS/WhatsApp reminders, M-Pesa demo fee option, Kiswahili toggle.",
        "Conclusion: CarePoint demonstrates how thoughtful HCI transforms outpatient scheduling from stressful queues into calm, accessible self-service.",
      ],
    },
  ];

  const slide = slides[index];

  const downloadSummary = () => {
    const text = slides
      .map(
        (s) =>
          `SLIDE ${s.num}: ${s.title} [${s.tag}]\n` +
          s.bullets.map((b) => `  - ${b}`).join("\n") +
          (s.highlight ? `\n  Note: ${s.highlight}` : "")
      )
      .join("\n\n--------------------------------------------\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CarePoint-HCI-Final-Presentation-Summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Deliverable 6 · Final Presentation
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            Final Project Presentation &amp; Report
          </h1>
          <p className="text-slate-600 mt-1 text-sm">
            Navigate slide-by-slide or switch to Full Report mode to print all 12
            sections cleanly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === "deck" ? "report" : "deck")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800"
          >
            {mode === "deck" ? (
              <>
                <LayoutGrid className="h-4 w-4 text-sky-600" />
                View All 12 Slides
              </>
            ) : (
              <>
                <Presentation className="h-4 w-4 text-sky-600" />
                Slide Deck Mode
              </>
            )}
          </button>
          <a
            href={PROJECT_META.presentationPptxUrl}
            download={PROJECT_META.presentationDownloadName}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 px-4 py-2 text-xs font-semibold text-teal-800"
          >
            <Download className="h-4 w-4" />
            Download Slides (.pptx)
          </a>
          <a
            href={PROJECT_META.reportDocxUrl}
            download={PROJECT_META.reportDownloadName}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800"
          >
            <FileText className="h-4 w-4" />
            Download Report (.docx)
          </a>
          <button
            type="button"
            onClick={downloadSummary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-800"
          >
            <Download className="h-4 w-4" />
            Download Outline
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      {mode === "deck" ? (
        <div className="space-y-4">
          {/* Active Slide Canvas */}
          <div className="print-container rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-8 sm:p-12 min-h-[420px] flex flex-col justify-between shadow-xl border border-slate-800">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  {slide.tag}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  Slide {slide.num} / {slides.length}
                </span>
              </div>
              <h2 className="font-heading text-2xl sm:text-4xl font-extrabold leading-tight">
                {slide.title}
              </h2>
              <ul className="space-y-3.5 text-slate-200 text-base sm:text-lg max-w-4xl">
                {slide.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-teal-400 shrink-0 mt-1" />
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {slide.highlight && (
              <div className="mt-8 rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-sm text-sky-200 font-medium">
                {slide.highlight}
              </div>
            )}
          </div>

          {/* Slide Navigation Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {slides.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Jump to Slide ${s.num}: ${s.title}`}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition-colors ${
                    idx === index
                      ? "bg-sky-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-sky-300"
                  }`}
                >
                  {s.num}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={index === slides.length - 1}
              onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Full Printable 12-Section Report Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {slides.map((s) => (
            <section
              key={s.num}
              className="print-container rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  {s.tag}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  Section {s.num} / 12
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-slate-900">
                {s.title}
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                {s.bullets.map((b, i) => (
                  <li key={i} className="leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
              {s.highlight && (
                <p className="text-xs bg-sky-50 border border-sky-200 rounded-xl p-2.5 text-sky-900 font-medium">
                  {s.highlight}
                </p>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Quick return links */}
      <div className="no-print flex flex-wrap gap-3 pt-2">
        <Link
          href="/hci/part-5"
          className="text-sm font-semibold text-sky-700 hover:underline"
        >
          ← Update Part 5 Actual Evaluation Findings
        </Link>
        <span className="text-slate-300">|</span>
        <Link
          href="/book"
          className="text-sm font-semibold text-teal-700 hover:underline"
        >
          Demonstrate Live Appointment Booking Prototype →
        </Link>
      </div>
    </div>
  );
}
