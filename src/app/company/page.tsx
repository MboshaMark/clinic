import NextImage from "next/image";
import Link from "next/link";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { asc } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { resolveHciTeamMember, DEFAULT_HCI_TEAM, PROJECT_META } from "@/lib/constants";
import { GitHubIcon } from "@/components/GitHubIcon";
import {
  Code2,
  Lightbulb,
  Users,
  ShieldCheck,
  Rocket,
  HeartHandshake,
  Mail,
  ExternalLink,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

const VALUES = [
  {
    icon: Lightbulb,
    title: "Innovation First",
    desc: "We approach every problem with curiosity, designing systems that simplify complex workflows for real users in real contexts.",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-100",
  },
  {
    icon: Users,
    title: "Human-Centred",
    desc: "Our software is shaped by research, user interviews, and iterative testing — not assumptions. People come before features.",
    color: "text-sky-600",
    bg: "bg-sky-50 border-sky-100",
  },
  {
    icon: ShieldCheck,
    title: "Reliable & Secure",
    desc: "We build with strong validation, role-based access control, and data integrity at every layer of the stack.",
    color: "text-teal-600",
    bg: "bg-teal-50 border-teal-100",
  },
  {
    icon: HeartHandshake,
    title: "Client Partnership",
    desc: "We work closely with our clients from brief to deployment, treating their goals as our own and communicating openly throughout.",
    color: "text-rose-600",
    bg: "bg-rose-50 border-rose-100",
  },
  {
    icon: Code2,
    title: "Modern Stack",
    desc: "We use production-grade technologies — Next.js, TypeScript, PostgreSQL, Tailwind CSS — to deliver fast, maintainable software.",
    color: "text-violet-600",
    bg: "bg-violet-50 border-violet-100",
  },
  {
    icon: Rocket,
    title: "Built to Scale",
    desc: "Every system we deliver is designed with growth in mind — clean architecture, documented APIs, and cloud-ready deployments.",
    color: "text-orange-600",
    bg: "bg-orange-50 border-orange-100",
  },
];

export default async function CompanyPage() {
  let members: (ReturnType<typeof resolveHciTeamMember> & { id: number })[] = [];
  try {
    const rows = await db.select().from(hciTeamMembers).orderBy(asc(hciTeamMembers.id));
    members = rows.map(resolveHciTeamMember) as typeof members;
  } catch {
    members = DEFAULT_HCI_TEAM.map((m, idx) => ({ id: idx + 1, ...m })) as typeof members;
  }

  if (members.length === 0) {
    members = DEFAULT_HCI_TEAM.map((m, idx) => ({ id: idx + 1, ...m })) as typeof members;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <Breadcrumbs items={[{ label: "Our Company" }]} />

      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_#38bdf8,_transparent_60%)]" />
        <div className="relative px-8 sm:px-14 py-14 sm:py-20 max-w-4xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 border border-teal-400/30 px-3.5 py-1 text-xs font-semibold text-teal-200">
            <Code2 className="h-3.5 w-3.5" />
            Software Solutions Company
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold leading-tight">
            Edufy Solutions
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed max-w-2xl">
            We are a software solutions company that designs, builds, and deploys
            digital systems for organisations that want technology that actually works
            for their people. From clinic appointment platforms to enterprise dashboards,
            we turn complex operational problems into clean, accessible software.
          </p>
          <p className="text-slate-400 leading-relaxed max-w-2xl">
            Founded by a team of developers and UX researchers, Edufy Solutions
            combines deep human-computer interaction expertise with modern full-stack
            engineering. We serve clients across East Africa and beyond, delivering
            solutions that are fast, reliable, and genuinely easy to use.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={PROJECT_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <GitHubIcon className="h-4 w-4" />
              View Our Work on GitHub
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Get in Touch
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="space-y-4">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            What We Do
          </h2>
          <p className="text-slate-600 mt-2 leading-relaxed">
            CarePoint Outpatient Clinic is one example of the kind of product we build —
            a full-stack appointment booking system for a small private clinic in Nairobi,
            complete with role-based dashboards for patients, doctors, receptionists, and
            admins, real-time slot management, and an accessible, mobile-first interface.
            Every decision was grounded in HCI research and iterative user testing.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {VALUES.map((v) => (
            <div
              key={v.title}
              className={`rounded-2xl border p-5 space-y-2 ${v.bg}`}
            >
              <v.icon className={`h-5 w-5 ${v.color}`} />
              <h3 className="font-heading font-bold text-slate-900 text-sm">{v.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="space-y-6">
        <div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            Meet the Team
          </h2>
          <p className="text-slate-600 mt-1">
            The people behind Edufy Solutions — developers, designers, and researchers
            who built CarePoint from the ground up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {members.map((m) => (
            <div
              key={m.slug}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
            >
              {/* Cover banner */}
              <div
                className="h-32 w-full shrink-0"
                style={{ background: `linear-gradient(135deg, ${m.avatarColor}, #0F172A)` }}
              />

              {/* Avatar — sits outside the card flow so it overlaps the banner */}
              <div className="px-6 flex flex-col flex-1">
                <div
                  className="h-28 w-28 rounded-2xl border-4 border-white shadow-lg overflow-hidden -mt-14 mb-4 shrink-0"
                  style={{ backgroundColor: m.avatarColor }}
                >
                  {m.avatarImage ? (
                    <NextImage
                      src={m.avatarImage}
                      alt={m.displayName}
                      width={112}
                      height={112}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <span className="h-full w-full text-white font-heading font-extrabold text-2xl flex items-center justify-center">
                      {m.initials}
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-bold text-slate-900 text-lg leading-tight">
                  {m.displayName}
                </h3>
                <p className="text-sm font-semibold text-sky-700 mt-0.5">{m.roleTitle}</p>
                <p className="text-xs font-mono text-slate-400 mt-1 mb-3">
                  {m.studentIdPlaceholder}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {m.bio}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 pb-5">
                  <a
                    href={`mailto:${m.emailPlaceholder}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-sky-700 min-w-0"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{m.emailPlaceholder}</span>
                  </a>
                  {m.profileLinkPlaceholder.startsWith("http") && (
                    <a
                      href={m.profileLinkPlaceholder}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-sky-700 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      GitHub
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  )}
                </div>

                <Link
                  href={`/hci/part-1/${m.slug}`}
                  className="mb-6 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-sky-700"
                >
                  View full developer profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-3xl bg-slate-50 border border-slate-200 p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
            Have a project in mind?
          </h2>
          <p className="text-slate-600 max-w-xl">
            We&apos;d love to hear about it. Whether you need a clinic management system,
            a customer portal, or a custom internal tool — let&apos;s build it together.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
        >
          Contact Us
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
