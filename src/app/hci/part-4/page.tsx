import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ClipboardCheck,
  Monitor,
  LifeBuoy,
} from "lucide-react";

const PROTOTYPE_SCREENS = [
  {
    num: "Screen 1",
    title: "Homepage",
    desc: "Entry point featuring 'Quality Healthcare, Made Easier.', services summary, 5-step How It Works, doctors, clinic hours (EAT), and prominent Book CTA.",
    href: "/",
    cta: "Open Homepage",
  },
  {
    num: "Screen 2",
    title: "Patient Login / Registration",
    desc: "Accessible auth with password visibility toggle, inline validation, helpful error messages, password recovery flow, and 4 one-click demo roles.",
    href: "/login",
    cta: "Open Login",
  },
  {
    num: "Screen 3",
    title: "Select Service & Doctor",
    desc: "Steps 1 & 2 of the live wizard: transparent KES fees, duration estimates, doctor photos, specialties, and clear selection rings.",
    href: "/book",
    cta: "Open Booking Step 1–2",
  },
  {
    num: "Screen 4",
    title: "Select Date & Time (EAT)",
    desc: "Steps 3 & 4 pulling live PostgreSQL availability. Booked and clinic-held slots appear visually crossed out and disabled.",
    href: "/book",
    cta: "Open Booking Step 3–4",
  },
  {
    num: "Screen 5",
    title: "Review & Confirmation",
    desc: "Steps 6 & 7: editable summary card followed by a confirmation screen with reference number (CP-2026-XXXX), Print & Download Slip actions.",
    href: "/book",
    cta: "Try Full Flow",
  },
  {
    num: "Screen 6",
    title: "Patient Dashboard",
    desc: "Authenticated portal for upcoming/past appointments, live-slot rescheduling, safe cancellation confirmation dialog, and profile editing.",
    href: "/dashboard/patient",
    cta: "Open Patient Dashboard",
  },
];

const ERROR_PATHS = [
  {
    scenario: "1. Attempting to book an unavailable slot",
    prevention: "UI disables booked and clinic-held slots with strikethrough + 'Booked'/'Clinic Hold' label.",
    errorMsg: "HTTP 409 conflict banner: 'Sorry, that appointment slot was just booked by another patient.'",
    recovery: "One-click 'Pick Another Time Slot' button jumps straight back to Step 4 with refreshed live availability.",
  },
  {
    scenario: "2. Submitting incomplete or invalid patient details",
    prevention: "HTML semantic types (`email`, `tel`) and step guard prevent advancing with missing fields.",
    errorMsg: "Inline red text directly beneath the specific input (`aria-invalid=true`) explaining what to fix.",
    recovery: "All previously selected service, doctor, date, and time values are preserved while the user corrects the field.",
  },
  {
    scenario: "3. Incorrect login credentials",
    prevention: "Password visibility toggle lets users verify typing before submitting.",
    errorMsg: "Clear alert: 'Incorrect email or password. Check Caps Lock, try again, or use Forgot password?'",
    recovery: "Direct link to 2-step password recovery flow plus one-click demonstration account buttons.",
  },
];

const CHECKLIST = [
  { label: "Entry point", detail: "Clear 'Book an Appointment' hero CTA, navbar link, and service deep links." },
  { label: "Main task flow", detail: "7 guided sequential steps with visible Stepper progress indicator." },
  { label: "Key controls", detail: "Large rounded selection cards, EAT date chips, slot buttons, and primary CTAs." },
  { label: "Navigation", detail: "Consistent top nav, breadcrumbs, Back/Next controls, and HCI sub-navigation." },
  { label: "Feedback", detail: "Loading spinners, active selection highlights, toast notifications, and status badges." },
  { label: "Error messages", detail: "Plain-language inline alerts using `role='alert'` — never cryptic HTTP codes." },
  { label: "Recovery options", detail: "Editable Review step, slot conflict recovery button, Reschedule, and Password Recovery." },
  { label: "Confirmation", detail: "Reference number, Print Receipt, Download `.txt` Slip, and Copy Reference." },
  { label: "Accessibility features", detail: "Skip link, visible focus rings, WCAG AA contrast, keyboard navigation, non-colour slot cues." },
  { label: "Human support escalation", detail: "Clinic demo phone number (+254 700 000 120) and Contact page on booking & footer." },
];

const DESIGN_PRINCIPLES = [
  { principle: "Visibility of system status", application: "Progress stepper, loading spinners, live availability counts, and appointment status badges." },
  { principle: "Match with the real world", application: "Plain healthcare terms, Kenyan Shillings (KES), and East Africa Time (EAT, UTC+3)." },
  { principle: "User control and freedom", application: "Back and Next controls, editable review step, rescheduling modal, and cancel confirmation." },
  { principle: "Error prevention", application: "Disabled and struck-through booked slots, step guards, and destructive action confirmations." },
  { principle: "Recognition over recall", application: "Visual service/doctor selection cards and persistent summary review card." },
  { principle: "Help and support", application: "Reception phone escalation (+254 700 000 120), clinic hours, and dedicated Contact page." },
];

const SUCCESS_CRITERIA = [
  { metric: "Task Completion Rate", target: "≥ 90% unassisted completion across Tasks 1–4", method: "Usability Testing" },
  { metric: "Time Taken to Book (Task 1)", target: "≤ 3 minutes for first-time patient users", method: "Usability Testing" },
  { metric: "Number of Critical Errors", target: "0 double bookings; ≤ 1 recoverable form error per session", method: "Usability Testing" },
  { metric: "Post-task Ease Rating (1–5 Likert)", target: "Mean rating ≥ 4.0 / 5.0", method: "Post-Task Survey" },
  { metric: "Heuristic Severity Rating", target: "0 Severity-4 (catastrophic) usability violations", method: "Heuristic Evaluation" },
  { metric: "WCAG 2.1 AA Compliance", target: "Pass contrast, focus order, form labels & keyboard access", method: "Accessibility Audit" },
];

export default function HciPart4Page() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 4: Prototype & Evaluation Plan" },
        ]}
      />
      <HciSubnav />

      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Deliverable 4 · Activities 4 &amp; 5
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
          System Prototype &amp; Evaluation Plan
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Documentation of our interactive full-stack prototype (Activity 4) and
          our structured <strong>proposed</strong> evaluation plan (Activity 5).
          Actual evaluation findings belong separately in Part 5.
        </p>
      </header>

      {/* ACTIVITY 4 */}
      <section className="space-y-8">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <span className="rounded-lg bg-sky-600 text-white px-2.5 py-1 text-xs font-bold">
            Activity 4
          </span>
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Interactive Prototype Documentation
          </h2>
        </div>

        {/* 6 Screens Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROTOTYPE_SCREENS.map((s) => (
            <div
              key={s.num}
              className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4 hover:border-sky-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    {s.num}
                  </span>
                  <Monitor className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {s.desc}
                </p>
              </div>
              <Link
                href={s.href}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-teal-700"
              >
                <span>{s.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* Main Success Path Flowchart */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-sky-950">
            Main Success Path (Happy Flow)
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {[
              "Enter Homepage",
              "Click Book Appointment",
              "Select Service (KES)",
              "Select Doctor",
              "Pick Date (EAT)",
              "Pick Open Slot",
              "Enter Contact Info",
              "Review Summary",
              "Confirm & Save Ref No.",
              "Print / Manage in Dashboard",
            ].map((node, i, arr) => (
              <div key={node} className="inline-flex items-center gap-2">
                <span className="rounded-xl bg-white border border-sky-300 text-sky-900 px-3 py-2 shadow-2xs">
                  {node}
                </span>
                {i < arr.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-sky-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Error & Recovery Paths */}
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-xl text-slate-900 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Error Prevention &amp; Recovery Paths
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {ERROR_PATHS.map((ep) => (
              <div
                key={ep.scenario}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5 text-sm"
              >
                <h4 className="font-heading font-bold text-slate-900">
                  {ep.scenario}
                </h4>
                <p className="text-xs text-slate-600">
                  <strong className="text-teal-800">Prevention:</strong> {ep.prevention}
                </p>
                <p className="text-xs text-rose-800 bg-rose-50 border border-rose-100 rounded-lg p-2">
                  <strong>Error Message:</strong> {ep.errorMsg}
                </p>
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-100 rounded-lg p-2">
                  <strong>Recovery:</strong> {ep.recovery}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 10-point Prototype Requirements Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-teal-600" />
            10-Point Prototype Coverage Checklist
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {CHECKLIST.map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-start gap-2.5"
              >
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900">{item.label}:</span>{" "}
                  <span className="text-slate-600">{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Design Principles Applied (Report §5.3) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-slate-900">
            Design Principles Applied &amp; Prototype Self-Evaluation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            {DESIGN_PRINCIPLES.map((dp) => (
              <div key={dp.principle} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                <p className="font-heading font-bold text-slate-900">{dp.principle}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{dp.application}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACTIVITY 5 — EVALUATION PLAN (PROPOSED ONLY!) */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-teal-600 text-white px-2.5 py-1 text-xs font-bold">
              Activity 5
            </span>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Evaluation Plan (Proposed Activities — Not Yet Executed)
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold px-3 py-1">
            Planned Methodology Only
          </span>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 flex items-start gap-2.5">
          <LifeBuoy className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Academic Transparency Notice:</strong> Everything below
            describes the <em>proposed</em> evaluation protocol to be conducted
            with real consenting participants. No results are fabricated here;
            actual findings should be recorded inside{" "}
            <Link href="/hci/part-5" className="font-bold underline">
              Part 5: Evaluation Documentation
            </Link>
            .
          </p>
        </div>

        {/* What We Want to Learn */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="font-heading font-bold text-lg text-slate-900">
            What We Want to Learn from Evaluation
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Can first-time patients complete the 7-step booking flow unassisted in under 3 minutes?</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Do patients understand disabled/held EAT slots and recover smoothly from form or slot errors?</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Can receptionists and doctors locate, filter, and update appointments without confusion?</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Are keyboard focus order, colour contrast, and 200% mobile zoom accessible across all pages?</span>
            </li>
          </ul>
        </div>

        {/* 3 Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <span className="text-xs font-bold text-sky-700 uppercase">Method 1</span>
            <h3 className="font-heading font-bold text-lg text-slate-900">
              Moderated Usability Testing
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Think-aloud task sessions with 6–8 representative participants
              (patients &amp; clinic staff roles) observing task completion,
              errors, hesitations, and completion time.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <span className="text-xs font-bold text-teal-700 uppercase">Method 2</span>
            <h3 className="font-heading font-bold text-lg text-slate-900">
              Heuristic Evaluation
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Independent expert walkthrough by 3–4 group evaluators against
              Nielsen&rsquo;s 10 Usability Heuristics, assigning severity scores
              (0 = no issue to 4 = usability catastrophe).
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <span className="text-xs font-bold text-slate-700 uppercase">Method 3 (Additional)</span>
            <h3 className="font-heading font-bold text-lg text-slate-900">
              WCAG 2.1 AA Accessibility Audit
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Manual keyboard-only traversal, contrast ratio verification,
              screen-reader landmark checks, and mobile zoom (200%) testing to
              ensure inclusive outpatient access.
            </p>
          </div>
        </div>

        {/* Example Usability Tasks */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-sky-600" />
            Proposed Usability Testing Tasks &amp; Target Participants
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {[
              { id: "T1", role: "Patient Participant", task: "Book a Paediatric Consultation with Dr. Esther Otieno for an upcoming weekday morning and download/note the reference number." },
              { id: "T2", role: "Patient Participant", task: "Sign in to the demo patient dashboard, reschedule an existing upcoming appointment to a new free slot, then inspect the cancellation confirmation dialog." },
              { id: "T3", role: "Receptionist Role", task: "Use the receptionist dashboard to search for an appointment, filter by doctor, and register a new walk-in patient without double booking." },
              { id: "T4", role: "Doctor Role", task: "Open the doctor schedule for today (EAT), review visit notes, and update one confirmed appointment's status to Completed." },
            ].map((t) => (
              <div key={t.id} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded bg-sky-600 text-white text-xs font-bold px-2 py-0.5">
                    {t.id}
                  </span>
                  <span className="text-xs font-semibold text-teal-800">{t.role}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{t.task}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Success Criteria Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Measurable Criterion</th>
                <th className="px-5 py-3 font-semibold">Target Success Benchmark</th>
                <th className="px-5 py-3 font-semibold">Evaluation Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SUCCESS_CRITERIA.map((sc) => (
                <tr key={sc.metric}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{sc.metric}</td>
                  <td className="px-5 py-3 text-slate-700">{sc.target}</td>
                  <td className="px-5 py-3 text-xs font-semibold text-sky-700">{sc.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-lg">
              How Findings Will Improve the Design
            </h3>
            <p className="text-sm text-slate-300 max-w-2xl">
              Prioritize severity 3–4 usability/accessibility defects first, refine
              confusing labels or slot feedback, update the prototype, and log
              every verified change in Part 5 before the final presentation.
            </p>
          </div>
          <Link
            href="/hci/part-5"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 px-5 py-2.5 text-sm font-bold shrink-0"
          >
            Go to Part 5 Logbook →
          </Link>
        </div>
      </section>
    </div>
  );
}
