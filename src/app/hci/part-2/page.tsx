import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import {
  AlertTriangle,
  Lightbulb,
  Users,
  Map,
  ClipboardList,
  Cpu,
  UserCircle,
  CheckCircle2,
} from "lucide-react";

const PROBLEMS = [
  "Long waiting times caused by manual appointment scheduling and unpredictable walk-in arrival spikes.",
  "Difficulty reaching the clinic by telephone during peak morning hours when one receptionist handles both callers and physical queues.",
  "Appointment conflicts and double bookings resulting from handwritten paper registers or disconnected spreadsheets.",
  "Lack of immediate appointment confirmation, leaving patients uncertain whether their requested slot is reserved.",
  "Difficulty tracking, rescheduling, or cancelling existing appointments for both patients and front-desk staff.",
  "Inconvenience and travel cost of physically visiting the clinic in advance just to schedule a non-emergency consultation.",
];

const OPPORTUNITIES = [
  "24/7 mobile-friendly self-service booking showing real-time doctor availability in East Africa Time (EAT).",
  "Automated slot locking to guarantee zero double bookings and issue instant confirmation reference numbers.",
  "Unified web portal empowering patients to reschedule/cancel online and receptionists to register walk-ins smoothly.",
  "Lightweight, accessible pages optimized for slower mobile data connections and varying digital literacy levels.",
];

const JOURNEY_STAGES = [
  {
    stage: "1. Need Arises",
    action: "Patient feels unwell or plans a routine check-up.",
    thought: "I need to see a doctor tomorrow morning before work.",
    emotion: "Concerned",
    pain: "Unsure which doctors are on duty or the KES consultation fee.",
    tone: "bg-sky-50 border-sky-200",
  },
  {
    stage: "2. Attempts Booking",
    action: "Calls clinic reception desk repeatedly.",
    thought: "Why is the line busy every time I call?",
    emotion: "Frustrated",
    pain: "Busy tone, unanswered calls, or depleted airtime.",
    tone: "bg-amber-50 border-amber-200",
  },
  {
    stage: "3. Travels Early",
    action: "Decides to walk into the clinic at 7:30 AM.",
    thought: "Hopefully I get a number near the front of the queue.",
    emotion: "Stressed",
    pain: "Unnecessary commute, matatu/fuel cost, missed work hours.",
    tone: "bg-rose-50 border-rose-200",
  },
  {
    stage: "4. Manual Registration",
    action: "Waits at reception while clerk writes in paper ledger.",
    thought: "They still can't tell me when I'll actually see the doctor.",
    emotion: "Anxious",
    pain: "Double-booked paper slots and slow handwritten lookup.",
    tone: "bg-rose-50 border-rose-200",
  },
  {
    stage: "5. Long Wait Room Stay",
    action: "Sits 1.5–3 hours waiting for name to be called.",
    thought: "Is there any update on the delay?",
    emotion: "Tired",
    pain: "Zero visibility into queue status or estimated wait time.",
    tone: "bg-amber-50 border-amber-200",
  },
  {
    stage: "6. Follow-up Gap",
    action: "Advised to return in 2 weeks; told to 'call back later'.",
    thought: "I hope I remember to call early next time.",
    emotion: "Uncertain",
    pain: "No confirmation slip, reminder, or self-service rescheduling.",
    tone: "bg-sky-50 border-sky-200",
  },
];

const REQUIREMENTS = [
  { id: "FR-01", category: "Functional", priority: "Must Have", text: "Patients can register, sign in, toggle password visibility, and recover forgotten passwords." },
  { id: "FR-02", category: "Functional", priority: "Must Have", text: "7-step guided appointment booking covering service, doctor, date (EAT), time slot, patient info, review, and confirmation." },
  { id: "FR-03", category: "Functional", priority: "Must Have", text: "System prevents double bookings by locking booked and clinic-blocked slots at both UI and database level." },
  { id: "FR-04", category: "Functional", priority: "Must Have", text: "Confirmation screen displays a unique reference number and allows printing or downloading a booking slip." },
  { id: "FR-05", category: "Functional", priority: "Must Have", text: "Role-based dashboards for Patient (reschedule/cancel), Receptionist (walk-ins/filters), Doctor (schedule), and Admin (KPIs & management)." },
  { id: "US-01", category: "Usability", priority: "Must Have", text: "First-time users should complete a booking within 3 minutes using clear progress indicators and plain healthcare terminology." },
  { id: "US-02", category: "Usability", priority: "Should Have", text: "Confirmation dialogs must appear before cancelling appointments, paired with helpful inline error messages and recovery buttons." },
  { id: "AC-01", category: "Accessibility", priority: "Must Have", text: "Meet WCAG 2.1 AA colour contrast (≥4.5:1 for normal text) across white, soft blue, teal, and slate surfaces." },
  { id: "AC-02", category: "Accessibility", priority: "Must Have", text: "Support complete keyboard navigation with clearly visible focus outlines, skip-to-content link, and semantic form labels." },
  { id: "AC-03", category: "Accessibility", priority: "Must Have", text: "Provide responsive layouts and large touch targets (≥40px height) with non-colour cues for unavailable slots and statuses." },
  { id: "DT-01", category: "Data", priority: "Must Have", text: "Store appointments, services (KES fees), doctors, schedules, and role accounts persistently in a relational PostgreSQL database." },
  { id: "EP-01", category: "Ethical & Privacy", priority: "Must Have", text: "Exclude clinical diagnoses, prescriptions, and sensitive medical records; use strictly fictional demonstration data." },
  { id: "EP-02", category: "Ethical & Privacy", priority: "Must Have", text: "Hash account passwords using bcrypt, keep cookies HTTP-only, and display clear academic prototype disclaimers on all pages." },
  { id: "CX-01", category: "Contextual", priority: "Should Have", text: "Display all currency in Kenyan Shillings (KES), times in East Africa Time (EAT), and optimize page weight for slower mobile connections." },
  { id: "CX-02", category: "Contextual", priority: "Could Have", text: "Provide SMS/WhatsApp appointment reminder hooks in future production releases and human reception escalation details." },
];

const priorityStyle = (p: string) => {
  if (p === "Must Have") return "bg-teal-50 text-teal-900 border-teal-200";
  if (p === "Should Have") return "bg-sky-50 text-sky-900 border-sky-200";
  return "bg-slate-100 text-slate-700 border-slate-300";
};

export default function HciPart2Page() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 2: Investigating the Problem Domain" },
        ]}
      />
      <HciSubnav />

      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Deliverable 2 · Activities 1 &amp; 2
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
          Investigating the Problem Domain
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Understanding Kenyan outpatient scheduling challenges, users, tasks,
          context of use, and translating insights into 15 prioritized,
          ethically sound system requirements.
        </p>
      </header>

      {/* ACTIVITY 1 */}
      <section className="space-y-8">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <span className="rounded-lg bg-sky-600 text-white px-2.5 py-1 text-xs font-bold">
            Activity 1
          </span>
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Discover and Define the Problem
          </h2>
        </div>

        {/* Context & Stakeholders */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h3 className="font-heading font-bold text-sm text-sky-800 uppercase tracking-wide">
              Selected Scenario
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              A small private outpatient clinic in Nairobi, Kenya replacing
              paper-book and phone-only scheduling with online appointments.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h3 className="font-heading font-bold text-sm text-teal-800 uppercase tracking-wide">
              Primary Users
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Adult outpatient patients, parents booking paediatric visits, and
              clinic receptionists managing daily schedules.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h3 className="font-heading font-bold text-sm text-slate-800 uppercase tracking-wide">
              Secondary Stakeholders
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Outpatient doctors, clinic administrators/owners, accompanying
              family caregivers, and IT support personnel.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h3 className="font-heading font-bold text-sm text-amber-800 uppercase tracking-wide">
              Context of Use
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Smartphones on variable 3G/4G bundles, desktop reception PCs, KES
              pricing, EAT time zone, and mixed digital literacy.
            </p>
          </div>
        </div>

        {/* Problem Statement */}
        <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
            Problem Statement
          </p>
          <p className="text-lg sm:text-xl font-heading font-semibold leading-relaxed">
            Individuals and families seeking outpatient care at small private
            Kenyan clinics currently experience long queues, unreachable phone
            lines, double bookings, and uncertain scheduling because appointment
            management relies on manual registers. They need a simple, reliable,
            and inclusive online booking system that gives immediate slot
            visibility and confirmation while supporting clinic receptionists,
            doctors, and administrators.
          </p>
        </div>

        {/* Problems & Opportunities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-rose-950 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              6 Identified Problems &amp; Barriers
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-800">
              {PROBLEMS.map((p, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-bold text-rose-700 shrink-0">{i + 1}.</span>
                  <span className="leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-teal-950 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-teal-700" />
              4 Opportunities for Improvement
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-800">
              {OPPORTUNITIES.map((o, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-1" />
                  <span className="leading-relaxed">{o}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* User Research Framework (Interviews & Observation) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-xl font-bold text-slate-900">
              Contextual Research: Interviews &amp; Observation Framework
            </h3>
            <span className="rounded-full bg-amber-100 border border-amber-200 px-3 py-0.5 text-xs font-semibold text-amber-900">
              Field Notes Pending in Report §2.2
            </span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            In line with Section 2.2 of our project report, the team planned
            semi-structured interviews and clinic workflow observations to
            understand scheduling bottlenecks. Per academic integrity standards,
            specific participant counts and field findings remain marked for
            completion once formal clinic sessions are logged.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <p className="font-heading font-bold text-slate-900">
                1. Stakeholder Interviews
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Targeted at adult outpatients, parents booking paediatric visits,
                and front-desk receptionists to uncover phone queue delays,
                booking uncertainty, and preferred confirmation channels.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <p className="font-heading font-bold text-slate-900">
                2. Direct Observation
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Focused on peak-hour walk-in registration, paper register
                lookups, double-booking conflicts, and how receptionists balance
                in-person queues with incoming phone calls.
              </p>
            </div>
          </div>
        </div>

        {/* User Personas */}
        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-600" />
            Illustrative User Personas (Fictional)
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Patient Persona */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <span className="h-14 w-14 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <UserCircle className="h-9 w-9" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                    Primary Persona 1 · Outpatient Patient
                  </span>
                  <h4 className="font-heading font-bold text-lg text-slate-900">
                    Fictional Persona: &ldquo;Working Parent&rdquo; (Age 34)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Accountant, Nairobi · Uses Android smartphone &amp; WhatsApp
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-bold text-slate-800 mb-1">Goals</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 text-xs">
                    <li>Book paediatric or adult check-ups outside clinic hours.</li>
                    <li>Know consultation fee (KES) and exact EAT time slot upfront.</li>
                    <li>Avoid sitting 2+ hours waiting with a young child.</li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-slate-800 mb-1">Frustrations</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 text-xs">
                    <li>Unanswered clinic phone lines at 8:00 AM.</li>
                    <li>Complex websites with cluttered forms and tiny text.</li>
                    <li>Having to re-explain details when rescheduling.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Receptionist Persona */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <span className="h-14 w-14 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                  <UserCircle className="h-9 w-9" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    Primary Persona 2 · Clinic Receptionist
                  </span>
                  <h4 className="font-heading font-bold text-lg text-slate-900">
                    Fictional Persona: &ldquo;Front-Desk Coordinator&rdquo; (Age 29)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Desktop PC + Phone desk · High daily multitasking load
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-bold text-slate-800 mb-1">Goals</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 text-xs">
                    <li>Quickly see today&rsquo;s schedule across all doctors.</li>
                    <li>Log walk-in patients without causing double bookings.</li>
                    <li>Filter by doctor, date, or status in seconds.</li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-slate-800 mb-1">Frustrations</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 text-xs">
                    <li>Interruptions from patients checking wait times.</li>
                    <li>Crossed-out entries in paper appointment books.</li>
                    <li>Manual end-of-day appointment tallying for management.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Current-State User Journey Map */}
        <div className="space-y-4">
          <h3 className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
            <Map className="h-5 w-5 text-teal-600" />
            Current-State User Journey Map (Manual Clinic Experience)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            {JOURNEY_STAGES.map((s) => (
              <div
                key={s.stage}
                className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 ${s.tone}`}
              >
                <div>
                  <p className="font-heading font-bold text-xs text-slate-900">
                    {s.stage}
                  </p>
                  <p className="text-xs text-slate-700 mt-1.5 leading-snug">
                    <strong>Action:</strong> {s.action}
                  </p>
                  <p className="text-[11px] italic text-slate-600 mt-1.5">
                    &ldquo;{s.thought}&rdquo;
                  </p>
                </div>
                <div className="pt-2 border-t border-black/10 space-y-1">
                  <span className="inline-block rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                    Mood: {s.emotion}
                  </span>
                  <p className="text-[11px] text-rose-900 leading-snug">
                    <strong>Pain:</strong> {s.pain}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACTIVITY 2 */}
      <section className="space-y-8">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <span className="rounded-lg bg-teal-600 text-white px-2.5 py-1 text-xs font-bold">
            Activity 2
          </span>
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Establish Requirements &amp; Domain Analyses
          </h2>
        </div>

        {/* 4 Concise Analysis Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
            <h3 className="font-heading font-bold text-base text-slate-900">
              1. User Analysis
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Users range from tech-savvy young professionals to elderly patients
              with limited digital literacy, alongside busy receptionists. Clear
              labels, step-by-step progress, high contrast, and human escalation
              (phone desk fallback) address this diversity.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
            <h3 className="font-heading font-bold text-base text-slate-900">
              2. Task Analysis (Core Booking Flow)
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Primary task decomposes into 7 atomic subtasks: (1) Identify care
              service → (2) Select physician → (3) Choose valid EAT date → (4)
              Pick free time slot → (5) Supply contact info → (6) Verify summary →
              (7) Receive &amp; save booking reference.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
            <h3 className="font-heading font-bold text-base text-slate-900">
              3. Domain Analysis
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Kenyan private outpatient clinics charge transparent per-visit
              fees in KES (no upfront web checkout needed here), operate Mon–Sat
              in EAT with a midday lunch break, and handle mixed online, phone,
              and walk-in bookings simultaneously.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2">
            <h3 className="font-heading font-bold text-base text-slate-900 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-sky-700" />
              4. Technology Review
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Built with Next.js App Router, TypeScript, Tailwind CSS, Lucide
              icons, Recharts, and PostgreSQL (Drizzle ORM). Server-rendered HTML
              and crisp lightweight UI minimize bandwidth usage while relational
              unique constraints enforce slot integrity.
            </p>
          </div>
        </div>

        {/* Requirements Table */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-sky-600" />
              System Requirements Table ({REQUIREMENTS.length} Requirements)
            </h3>
            <span className="text-xs text-slate-500">
              Includes 3 Accessibility &amp; 2 Ethical/Privacy requirements (all Must Have)
            </span>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold w-20">ID</th>
                  <th className="px-4 py-3 font-semibold w-36">Category</th>
                  <th className="px-4 py-3 font-semibold w-32">Priority</th>
                  <th className="px-4 py-3 font-semibold">Requirement Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {REQUIREMENTS.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-sky-700">
                      {r.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {r.category}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${priorityStyle(
                          r.priority
                        )}`}
                      >
                        {r.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 leading-relaxed">
                      {r.text}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {/* Design Success & Failure Criteria */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-6 space-y-3">
          <h3 className="font-heading font-bold text-lg text-sky-950">
            Criteria for Judging Design Success or Failure
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-sky-900">
            <div className="bg-white rounded-xl border border-sky-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">Key Success Criteria (Most Promising)</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                At least 90% unassisted task completion, first-time booking
                under 3 minutes, zero double bookings enforced at database level,
                ease-of-use rating ≥ 4.0/5, and full WCAG 2.1 AA keyboard and
                contrast compliance.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-sky-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">Failure Indicators</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                Users abandoning booking due to login walls or unclear fees,
                overlapping time slots confirmed for the same doctor, unreadable
                mobile schedules, or Severity-4 usability blockers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
