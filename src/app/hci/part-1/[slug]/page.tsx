import Link from "next/link";
import NextImage from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Mail, ExternalLink, Briefcase, User } from "lucide-react";
import { resolveHciTeamMember } from "@/lib/constants";
import { GitHubIcon } from "@/components/GitHubIcon";

export const dynamic = "force-dynamic";

export default async function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Fetch all members to build prev/next navigation
  const allRaw = await db.select().from(hciTeamMembers).orderBy(asc(hciTeamMembers.id));
  const allMembers = allRaw.map(resolveHciTeamMember);

  const currentIndex = allMembers.findIndex((m) => m.slug === slug);
  if (currentIndex === -1) notFound();

  const member = allMembers[currentIndex];
  const prevMember = currentIndex > 0 ? allMembers[currentIndex - 1] : null;
  const nextMember = currentIndex < allMembers.length - 1 ? allMembers[currentIndex + 1] : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 1", href: "/hci/part-1" },
          { label: member.displayName },
        ]}
      />
      <HciSubnav />

      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div
          className="h-28 w-full"
          style={{
            background: `linear-gradient(135deg, ${member.avatarColor}, #0F172A)`,
          }}
        />
        <div className="px-6 sm:px-10 pb-10 -mt-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-5">
              <div
                className="h-24 w-24 rounded-3xl border-4 border-white shadow-md overflow-hidden shrink-0"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.avatarImage ? (
                  <NextImage
                    src={member.avatarImage}
                    alt={member.displayName}
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="h-full w-full text-white font-heading font-extrabold text-2xl flex items-center justify-center">
                    {member.initials}
                  </span>
                )}
              </div>
              <div className="pb-1">
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                  {member.displayName}
                </h1>
                <p className="text-sky-700 font-semibold">{member.roleTitle}</p>
              </div>
            </div>
            <span className="font-mono text-xs bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl self-start sm:self-end">
              {member.studentIdPlaceholder}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm">
            <p className="flex items-center gap-2.5 text-slate-700 break-all">
              <Mail className="h-4 w-4 text-sky-600 shrink-0" />
              <a
                href={`mailto:${member.emailPlaceholder}`}
                className="text-sky-700 hover:underline font-medium"
              >
                {member.emailPlaceholder}
              </a>
            </p>
            <p className="flex items-center gap-2.5 text-slate-700 break-all">
              <GitHubIcon className="h-4 w-4 text-slate-800 shrink-0" />
              {member.profileLinkPlaceholder.startsWith("http") ? (
                <a
                  href={member.profileLinkPlaceholder}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
                >
                  <span>{member.profileLinkPlaceholder}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <span>{member.profileLinkPlaceholder}</span>
              )}
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 p-5 space-y-2">
              <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-teal-600" />
                Project Responsibilities &amp; Contributions
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {member.responsibilities}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5 space-y-2">
              <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-sky-600" />
                Member Biography
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {member.bio}
              </p>
            </div>
          </div>

          {/* Prev / Next member navigation */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              {currentIndex + 1} of {allMembers.length} team members
            </p>
            <div className="grid grid-cols-2 gap-3">
              {prevMember ? (
                <Link
                  href={`/hci/part-1/${prevMember.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50 px-4 py-3 transition-colors group"
                >
                  <ChevronLeft className="h-5 w-5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                  <div
                    className="h-10 w-10 rounded-xl overflow-hidden shrink-0 border border-slate-200"
                    style={{ backgroundColor: prevMember.avatarColor }}
                  >
                    {prevMember.avatarImage ? (
                      <NextImage
                        src={prevMember.avatarImage}
                        alt={prevMember.displayName}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="h-full w-full text-white text-xs font-bold flex items-center justify-center">
                        {prevMember.initials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400 font-medium">Previous</p>
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 truncate">
                      {prevMember.displayName}
                    </p>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextMember ? (
                <Link
                  href={`/hci/part-1/${nextMember.slug}`}
                  className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50 px-4 py-3 transition-colors group text-right"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400 font-medium">Next</p>
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 truncate">
                      {nextMember.displayName}
                    </p>
                  </div>
                  <div
                    className="h-10 w-10 rounded-xl overflow-hidden shrink-0 border border-slate-200"
                    style={{ backgroundColor: nextMember.avatarColor }}
                  >
                    {nextMember.avatarImage ? (
                      <NextImage
                        src={nextMember.avatarImage}
                        alt={nextMember.displayName}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="h-full w-full text-white text-xs font-bold flex items-center justify-center">
                        {nextMember.initials}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-sky-600 shrink-0" />
                </Link>
              ) : (
                <div />
              )}
            </div>
          </div>

          {/* Back links */}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/team"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Team Page
            </Link>
            <Link
              href="/hci/part-1"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Part 1 Deliverable
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
