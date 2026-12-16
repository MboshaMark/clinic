import Link from "next/link";
import { db } from "@/db";
import { doctors, services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import {
  ArrowRight,
  Calendar,
  Clock,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  BookOpen,
  UserCheck,
  CalendarCheck,
  FileText,
  Sparkles,
  MessageSquareQuote,
  Presentation,
  Download,
  Users,
} from "lucide-react";
import { ServiceIcon } from "@/components/ServiceIcon";
import { CLINIC_INFO, formatKes, HCI_DELIVERABLES, PROJECT_META } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const clinicServices = await db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.id));

  const clinicDoctors = await db
    .select()
    .from(doctors)
    .orderBy(asc(doctors.id));

  const steps = [
    {
      num: "01",
      title: "Choose a medical service",
      desc: "Browse transparent outpatient options with KES consultation fees and estimated visit times.",
      icon: Sparkles,
    },
    {
      num: "02",
      title: "Select a doctor",
      desc: "Pick an available physician suited to your outpatient or family care need.",
      icon: UserCheck,
    },
    {
      num: "03",
      title: "Pick an available date & time",
      desc: "View real-time East Africa Time (EAT) slots. Already booked slots are blocked automatically.",
      icon: Calendar,
    },
    {
      num: "04",
      title: "Enter patient details",
      desc: "Provide basic contact details with clear inline guidance and immediate error checks.",
      icon: FileText,
    },
    {
      num: "05",
      title: "Confirm the appointment",
      desc: "Review everything clearly and receive an instant reference number you can print or save.",
      icon: CalendarCheck,
    },
  ];

  const benefits = [
    {
      icon: Clock,
      title: "No More Long Waiting Queues",
      desc: "Arrive close to your scheduled EAT time slot instead of waiting hours in line for manual registration.",
    },
    {
      icon: Phone,
      title: "No Missed Calls or Busy Lines",
      desc: "Book 24/7 from your phone or computer without repeatedly calling the reception desk.",
    },
    {
      icon: ShieldCheck,
      title: "Zero Double Bookings",
      desc: "Live database slot checking immediately prevents two patients from booking the same doctor and time.",
    },
    {
      icon: Smartphone,
      title: "Simple for Everyone",
      desc: "Clear language, large touch targets, keyboard navigation, and lightweight pages suited to slower networks.",
    },
  ];

  const testimonials = [
    {
      quote:
        "I booked a paediatric visit for my daughter in under two minutes from my phone. Knowing the exact time slot saved our entire morning.",
      name: "Fictional Patient A",
      role: "Parent, Kilimani (Demo Testimonial)",
    },
    {
      quote:
        "The step-by-step confirmation screen clearly showed the doctor, KES fee, and reference number. Even my parents found it easy to follow.",
      name: "Fictional Patient B",
      role: "Family Care Patient (Demo Testimonial)",
    },
    {
      quote:
        "Rescheduling my follow-up appointment online was much calmer than calling repeatedly during clinic rush hours.",
      name: "Fictional Patient C",
      role: "Outpatient Visitor (Demo Testimonial)",
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/90 via-white to-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1.5 text-xs font-semibold text-teal-800">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                <span>Private Outpatient Clinic · Nairobi, Kenya (EAT)</span>
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Quality Healthcare,{" "}
                <span className="text-sky-700">Made Easier.</span>
              </h1>

              <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                Skip telephone bottlenecks and clinic waiting queues. Book, view,
                and manage your outpatient medical appointments online in minutes
                at CarePoint Outpatient Clinic — with instant confirmation and
                transparent KES fees.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-6 py-3.5 text-base font-semibold shadow-sm hover:shadow transition-all"
                >
                  <Calendar className="h-5 w-5" />
                  <span>Book an Appointment</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/hci"
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-5 py-3.5 text-base font-semibold transition-colors"
                >
                  <BookOpen className="h-5 w-5 text-teal-700" />
                  <span>HCI Project Deliverables</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Instant reference number
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Double-booking prevention
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  WCAG 2.1 AA friendly
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-xl bg-slate-100">
                <img
                  src="/images/hero-clinic.svg"
                  alt="East African female physician calmly consulting with a smiling adult patient inside CarePoint Outpatient Clinic"
                  className="w-full h-[360px] sm:h-[440px] object-cover"
                />
                {/* Floating reassurance card */}
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur rounded-2xl border border-slate-200 p-4 shadow-lg">
                  <div className="flex items-start gap-3">
                    <span className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <CalendarCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                        Live Availability
                      </p>
                      <p className="font-heading font-bold text-slate-900 text-sm">
                        {clinicDoctors.length} Doctors · {clinicServices.length} Outpatient Services
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Mon–Fri 8:00 AM – 6:00 PM EAT
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR SERVICES */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
                Outpatient Care
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
                Our Services
              </h2>
              <p className="text-slate-600 mt-2 max-w-2xl">
                Clear consultation options designed for individuals and families,
                with transparent pricing in Kenyan Shillings (KES).
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
            >
              <span>View all services &amp; search</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinicServices.slice(0, 6).map((svc) => (
              <article
                key={svc.id}
                className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="h-12 w-12 rounded-xl bg-sky-50 text-sky-700 group-hover:bg-teal-50 group-hover:text-teal-700 transition-colors flex items-center justify-center shrink-0">
                    <ServiceIcon name={svc.iconName} className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {formatKes(svc.feeKes)}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-900 mt-4">
                  {svc.name}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                  {svc.description}
                </p>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {svc.durationMinutes} mins
                  </span>
                  <Link
                    href={`/book?service=${svc.slug}`}
                    className="font-semibold text-sky-700 hover:text-teal-700 inline-flex items-center gap-1"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
              Simple 5-Stage Journey
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              How It Works
            </h2>
            <p className="text-slate-600 mt-2">
              Designed for first-time visitors and patients with limited digital
              experience — clear guidance from start to confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col relative"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="h-10 w-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-heading text-2xl font-extrabold text-slate-200">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-slate-900 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Try the Interactive Booking Flow</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. HEALTHCARE PROFESSIONALS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
                Dedicated Care Team
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
                Meet Our Healthcare Professionals
              </h2>
              <p className="text-slate-600 mt-2 max-w-2xl">
                Fictional clinician profiles demonstrating doctor selection,
                specialties, and daily outpatient schedules.
              </p>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
            >
              <span>About the clinic</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clinicDoctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="h-60 bg-slate-100 overflow-hidden">
                  <img
                    src={doc.avatarUrl}
                    alt={`Portrait of ${doc.fullName}, ${doc.specialty}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 rounded-full px-2.5 py-0.5 self-start">
                    {doc.qualifications}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-slate-900 mt-3">
                    {doc.fullName}
                  </h3>
                  <p className="text-sm font-medium text-sky-700 mt-0.5">
                    {doc.specialty}
                  </p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                    {doc.bio}
                  </p>
                  <Link
                    href={`/book?doctorId=${doc.id}`}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-600 hover:text-white hover:border-sky-600 text-sky-800 px-4 py-2 text-sm font-semibold transition-colors"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Book with Doctor</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BENEFITS OF ONLINE BOOKING */}
      <section className="py-16 lg:py-20 bg-sky-50/70 border-y border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
                Why Digital Scheduling Matters
              </p>
              <h2 className="font-heading text-3xl font-bold text-slate-900 leading-tight">
                Benefits of Online Appointment Booking
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Small private outpatient clinics often rely on handwritten
                ledgers, busy telephone lines, and walk-in queues. Online
                scheduling relieves reception pressure while giving patients
                clarity and peace of mind.
              </p>
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm mt-4">
                <img
                  src="/images/clinic-reception.svg"
                  alt="Clean calm outpatient clinic reception desk at CarePoint Clinic"
                  className="w-full h-56 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {benefits.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs"
                  >
                    <span className="h-11 w-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-heading font-bold text-base text-slate-900 mt-4">
                      {b.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {b.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. HCI PROJECT DELIVERABLES SPOTLIGHT */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 overflow-hidden relative">
            <div className="max-w-3xl mb-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 border border-teal-400/30 px-3 py-1 text-xs font-semibold text-teal-200">
                <BookOpen className="h-3.5 w-3.5" />
                Academic HCI Group Project Documentation
              </span>
              <h2 className="font-heading text-3xl font-bold mt-3">
                Explore All Six HCI Project Deliverables
              </h2>
              <p className="text-slate-300 mt-2 leading-relaxed">
                Alongside the live appointment booking prototype and four
                role-based dashboards, this platform documents our full HCI
                lifecycle — from problem discovery and design alternatives to
                evaluation planning and our editable results logbook.
              </p>
              <div className="flex flex-wrap gap-3 mt-5">
                <a
                  href={PROJECT_META.presentationPptxUrl}
                  download={PROJECT_META.presentationDownloadName}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-4 py-2.5 text-sm font-bold transition-colors"
                >
                  <Presentation className="h-4 w-4" />
                  <span>CarePoint_HCI_Presentation (.pptx)</span>
                  <Download className="h-4 w-4" />
                </a>
                <a
                  href={PROJECT_META.reportDocxUrl}
                  download={PROJECT_META.reportDownloadName}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
                >
                  <FileText className="h-4 w-4 text-sky-300" />
                  <span>CarePoint_HCI_Report (.docx)</span>
                  <Download className="h-4 w-4" />
                </a>
                <Link
                  href="/team"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
                >
                  <Users className="h-4 w-4 text-teal-300" />
                  <span>Project Team</span>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {HCI_DELIVERABLES.map((item) => (
                <Link
                  key={item.part}
                  href={item.slug}
                  className="group rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-sky-400 p-5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                      {item.shortTitle}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h3 className="font-heading font-semibold text-white text-base mt-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {item.subtitle}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS (Fictional Demo Content Clearly Labelled) */}
      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="inline-block rounded-full bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-1 mb-2">
                Fictional Demonstration Content
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                Sample Patient Experiences
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              Note: Testimonials below are illustrative placeholder examples
              created for this academic prototype, not verified patient reviews.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <blockquote
                key={t.name}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <MessageSquareQuote className="h-6 w-6 text-teal-600/70 mb-3" />
                  <p className="text-slate-700 text-sm leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 pt-4 border-t border-slate-100">
                  <p className="font-heading font-semibold text-sm text-slate-900">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT & HOURS SUMMARY */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Visit or Reach Reception
              </p>
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Clinic Contact &amp; Operating Hours
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Prefer assistance from a receptionist? Contact our clinic desk
                during East Africa Time (EAT) hours or book online anytime.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 pt-2"
              >
                <span>Open full Contact page</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <span>{CLINIC_INFO.location}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-5 w-5 text-sky-600 shrink-0" />
                <span>{CLINIC_INFO.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 text-sky-600 shrink-0" />
                <span>{CLINIC_INFO.email}</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 text-sm">
              <p className="font-heading font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-600" />
                Operating Hours (EAT)
              </p>
              {CLINIC_INFO.hours.map((h) => (
                <div
                  key={h.day}
                  className="flex flex-col sm:flex-row sm:justify-between gap-0.5 border-b border-slate-100 last:border-0 pb-2 last:pb-0 text-xs"
                >
                  <span className="font-medium text-slate-800">{h.day}</span>
                  <span className="text-slate-600">{h.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
