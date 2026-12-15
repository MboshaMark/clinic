import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { ArrowLeft, Mail, ExternalLink, Briefcase, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [member] = await db
    .select()
    .from(hciTeamMembers)
    .where(eq(hciTeamMembers.slug, slug))
    .limit(1);

  if (!member) {
    notFound();
  }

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
                className="h-24 w-24 rounded-3xl border-4 border-white shadow-md text-white font-heading font-extrabold text-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.initials}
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
              <span>{member.emailPlaceholder}</span>
            </p>
            <p className="flex items-center gap-2.5 text-slate-700 break-all">
              <ExternalLink className="h-4 w-4 text-teal-600 shrink-0" />
              <span>{member.profileLinkPlaceholder}</span>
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
                Member Biography (Editable Placeholder)
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {member.bio}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/hci/part-1"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Team &amp; Edit Placeholder
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
