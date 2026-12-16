import Link from "next/link";
import { db } from "@/db";
import { doctors } from "@/db/schema";
import { asc } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CheckCircle2, HeartHandshake, Eye, ShieldCheck, Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const clinicDoctors = await db
    .select()
    .from(doctors)
    .orderBy(asc(doctors.id));

  const hciPrinciples = [
    {
      title: "Visibility of System Status",
      desc: "Clear 7-step progress indicator, loading states, toast feedback, and live slot availability badges.",
    },
    {
      title: "Match Between System & Real World",
      desc: "Plain healthcare terms, Kenyan Shillings (KES), East Africa Time (EAT), and familiar outpatient service labels.",
    },
    {
      title: "User Control & Freedom",
      desc: "Easy Back buttons in the wizard, editable review step, rescheduling, and safe cancellation dialogs.",
    },
    {
      title: "Error Prevention & Recovery",
      desc: "Booked/blocked slots cannot be selected, inline validation catches typos early, and server conflicts offer instant recovery.",
    },
    {
      title: "Recognition Rather Than Recall",
      desc: "Visible doctor portraits, service summaries, persistent appointment review card, and clear status labels.",
    },
    {
      title: "Accessibility & Inclusive Design",
      desc: "High-contrast palette, visible keyboard focus rings, skip link, semantic ARIA roles, and mobile-first touch targets.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      <Breadcrumbs items={[{ label: "About the Clinic" }]} />

      {/* Clinic Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
            Fictional Kenyan Outpatient Clinic Context
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            About CarePoint Outpatient Clinic
          </h1>
          <p className="text-slate-600 leading-relaxed">
            CarePoint Outpatient Clinic is a small fictional private outpatient
            facility situated in Kilimani, Nairobi, Kenya. Designed to serve
            individuals and families seeking dependable primary care, the clinic
            operates with a focused team of doctors, receptionists, and
            administrative staff.
          </p>
          <p className="text-slate-600 leading-relaxed">
            Our digital platform replaces paper appointment books, missed phone
            calls, and unpredictable waiting room queues with a calm, accessible
            online appointment booking experience tailored to everyday Kenyan
            connectivity and digital literacy needs.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-sky-50 border border-sky-100 p-4">
              <HeartHandshake className="h-5 w-5 text-sky-700 mb-2" />
              <p className="font-heading font-bold text-slate-900 text-sm">
                Patient-First
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Warm, respectful outpatient guidance
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-100 p-4">
              <Eye className="h-5 w-5 text-teal-700 mb-2" />
              <p className="font-heading font-bold text-slate-900 text-sm">
                Transparent
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Clear KES fees &amp; live EAT slots
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <ShieldCheck className="h-5 w-5 text-slate-700 mb-2" />
              <p className="font-heading font-bold text-slate-900 text-sm">
                Privacy Minded
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Scheduling only — no diagnosis records
              </p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg">
            <img
              src="/images/clinic-reception.webp"
              alt="Receptionist helping a patient arrange an appointment at a clinic"
              className="w-full h-[380px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
          Our Medical Team
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {clinicDoctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-5"
            >
              <img
                src={doc.avatarUrl}
                alt={doc.fullName}
                className="w-full sm:w-32 h-44 sm:h-32 rounded-xl object-cover object-top shrink-0"
              />
              <div className="flex-1">
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  {doc.fullName}
                </h3>
                <p className="text-sm font-medium text-sky-700">{doc.specialty}</p>
                <p className="text-xs text-teal-700 font-semibold mt-0.5">
                  {doc.qualifications}
                </p>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {doc.bio}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Clinic Hours: {doc.startTime} – {doc.endTime} EAT ({doc.slotDurationMinutes}-min slots)
                </p>
                <Link
                  href={`/book?doctorId=${doc.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-teal-700 mt-3"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Schedule appointment</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HCI Principles Applied */}
      <section className="rounded-3xl bg-slate-50 border border-slate-200 p-8 sm:p-10">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          Human-Computer Interaction Principles Applied
        </h2>
        <p className="text-slate-600 mt-2 max-w-2xl">
          Every clinic screen intentionally applies established Nielsen &amp; HCI
          usability guidelines so patients and clinic staff work confidently.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {hciPrinciples.map((p) => (
            <div key={p.title} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 text-teal-700 font-heading font-bold text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{p.title}</span>
              </div>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <Link
            href="/hci"
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            Read Full HCI Documentation (Parts 1–6) →
          </Link>
        </div>
      </section>
    </div>
  );
}
