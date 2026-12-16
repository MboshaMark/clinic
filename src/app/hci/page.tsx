import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { HCI_DELIVERABLES, PROJECT_META } from "@/lib/constants";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Layers,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Presentation,
  Search,
  Users,
  ExternalLink,
} from "lucide-react";

const ICONS = [Users, Search, Layers, ClipboardCheck, FileText, Presentation];

export default function HciOverviewPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs items={[{ label: "HCI Project Deliverables" }]} />
      <HciSubnav />

      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-8 sm:p-12 space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 border border-teal-400/30 px-3.5 py-1 text-xs font-semibold text-teal-200">
          <BookOpen className="h-3.5 w-3.5" />
          Academic HCI Group Project · All 6 Deliverables
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight max-w-3xl">
          Clinic Appointment Booking System — Complete HCI Design Process
        </h1>
        <p className="text-slate-300 max-w-3xl leading-relaxed">
          This dedicated project portal documents our complete Human-Computer
          Interaction lifecycle for <strong>CarePoint Outpatient Clinic</strong>{" "}
          (Kenya). Every deliverable follows the lecturer&rsquo;s six-part
          structure and connects directly to our working full-stack prototype.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2.5 text-sm font-bold transition-colors"
          >
            <Calendar className="h-4 w-4" />
            Launch Live Booking Prototype
          </Link>
          <Link
            href="/hci/part-6"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <Presentation className="h-4 w-4" />
            Open Final Presentation Deck
          </Link>
          <a
            href={PROJECT_META.reportDocxUrl}
            download={PROJECT_META.reportDownloadName}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <FileText className="h-4 w-4" />
            Download Report (.docx)
          </a>
          <a
            href={PROJECT_META.presentationPptxUrl}
            download={PROJECT_META.presentationDownloadName}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <Presentation className="h-4 w-4" />
            Download Slides (.pptx)
          </a>
          <a
            href={PROJECT_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            GitHub Repo
          </a>
        </div>
      </section>

      {/* 6 Deliverable Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {HCI_DELIVERABLES.map((item, idx) => {
          const Icon = ICONS[idx] ?? BookOpen;
          return (
            <Link
              key={item.part}
              href={item.slug}
              className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-400 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="h-11 w-11 rounded-xl bg-sky-50 text-sky-700 group-hover:bg-teal-50 group-hover:text-teal-700 flex items-center justify-center transition-colors">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                    {item.shortTitle}
                  </span>
                </div>
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 group-hover:text-teal-700">
                <span>Open Deliverable</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Academic Integrity Banner */}
      <section className="rounded-2xl bg-sky-50 border border-sky-200 p-6 flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 text-sky-700 shrink-0 mt-0.5" />
        <div className="text-sm text-sky-950 space-y-1">
          <p className="font-heading font-bold">
            Academic Integrity &amp; Data Ethics Note
          </p>
          <p className="leading-relaxed text-sky-900">
            Team member profiles in Part 1 and the{" "}
            <Link href="/team" className="font-semibold underline">
              Team page
            </Link>{" "}
            document the CarePoint HCI Group developers and their roles.
            Similarly, Part 4 separates the <em>proposed evaluation plan</em>{" "}
            from Part 5&rsquo;s <em>actual evaluation logbook</em> — no
            fabricated participant testing results are pre-filled.
          </p>
        </div>
      </section>
    </div>
  );
}
