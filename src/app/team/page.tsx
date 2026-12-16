import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TeamMembersClient, type TeamMember } from "@/components/TeamMembersClient";
import {
  DEFAULT_HCI_TEAM,
  HCI_DELIVERABLES,
  PROJECT_META,
  resolveHciTeamMember,
} from "@/lib/constants";
import {
  Users,
  ExternalLink,
  FileText,
  Presentation,
  BookOpen,
  ArrowRight,
  Globe,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  let members: TeamMember[] = [];
  try {
    const rows = await db
      .select()
      .from(hciTeamMembers)
      .orderBy(asc(hciTeamMembers.id));
    members = rows.map(resolveHciTeamMember);
  } catch {
    members = [];
  }

  if (members.length === 0) {
    members = DEFAULT_HCI_TEAM.map((m, idx) => ({ id: idx + 1, ...m }));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Breadcrumbs items={[{ label: "Project Team" }]} />

      {/* Group Identity Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-8 sm:p-12 space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 border border-teal-400/30 px-3.5 py-1 text-xs font-semibold text-teal-200">
          <Users className="h-3.5 w-3.5" />
          {PROJECT_META.groupName} · {PROJECT_META.term}
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight max-w-3xl">
          CarePoint Outpatient Clinic — Development &amp; HCI Research Team
        </h1>
        <p className="text-slate-300 max-w-3xl leading-relaxed">
          We are the three-member Human–Computer Interaction project group
          behind <strong>CarePoint Outpatient Clinic</strong>, an accessible
          clinic appointment booking system designed for small private
          outpatient clinics in Nairobi, Kenya (KES &amp; EAT).
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={PROJECT_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2.5 text-sm font-bold transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            View GitHub Repository
          </a>
          <a
            href={PROJECT_META.reportDocxUrl}
            download={PROJECT_META.reportDownloadName}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <FileText className="h-4 w-4" />
            Project Report (.docx)
          </a>
          <a
            href={PROJECT_META.presentationPptxUrl}
            download={PROJECT_META.presentationDownloadName}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <Presentation className="h-4 w-4" />
            Final Presentation (.pptx)
          </a>
          <a
            href={PROJECT_META.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            <Globe className="h-4 w-4" />
            Live Deployment
          </a>
        </div>
      </section>

      {/* Team Cards */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Group Members &amp; Individual Developer Pages
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Click any member card to view their individual developer profile
              page, or edit profile details stored in PostgreSQL.
            </p>
          </div>
          <Link
            href="/hci/part-1"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" />
            Open Deliverable 1 (Part 1)
          </Link>
        </div>

        <TeamMembersClient initialMembers={members} />
      </section>

      {/* Links to All 6 Deliverables */}
      <section className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-xl font-bold text-slate-900">
          Project Deliverables &amp; Documentation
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
