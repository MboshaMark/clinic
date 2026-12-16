import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { CheckCircle2, ArrowRight, Trophy, AlertCircle, Accessibility } from "lucide-react";

const MATRIX_ROWS = [
  { criterion: "Ease of Learning (First-Time Users)", alt1: "5 / 5", alt2: "3 / 5", alt3: "3 / 5" },
  { criterion: "Low Digital Literacy Suitability", alt1: "5 / 5", alt2: "2 / 5", alt3: "3 / 5" },
  { criterion: "Mobile Responsiveness (Small Screens)", alt1: "5 / 5", alt2: "2 / 5", alt3: "4 / 5" },
  { criterion: "Error Prevention & Step Validation", alt1: "5 / 5", alt2: "4 / 5", alt3: "4 / 5" },
  { criterion: "WCAG 2.1 AA Keyboard & Screen Reader Flow", alt1: "5 / 5", alt2: "3 / 5", alt3: "4 / 5" },
  { criterion: "Low-Bandwidth Performance", alt1: "5 / 5", alt2: "4 / 5", alt3: "3 / 5" },
  { criterion: "Speed for Frequent / Returning Users", alt1: "3 / 5", alt2: "5 / 5", alt3: "5 / 5" },
  { criterion: "Total Weighted HCI Score (out of 35)", alt1: "33 / 35 ★", alt2: "23 / 35", alt3: "26 / 35" },
];

export default function HciPart3Page() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 3: Design Alternatives" },
        ]}
      />
      <HciSubnav />

      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Deliverable 3 · Divergent Ideation &amp; Evaluation
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
          Generate &amp; Evaluate Design Alternatives
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Three distinct interaction paradigms were sketched as low-fidelity
          wireframes and evaluated systematically against HCI principles for a
          small private Kenyan outpatient clinic.
        </p>
      </header>

      {/* THREE ALTERNATIVES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alternative 1 — SELECTED */}
        <article className="rounded-3xl border-2 border-teal-500 bg-white p-6 shadow-sm flex flex-col space-y-5 relative">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-teal-600 text-white px-3 py-1 text-xs font-bold inline-flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5" /> Selected Design
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">ALT-01</span>
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Alternative 1: Simple Step-by-Step Booking Interface
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              A linear, progressive-disclosure wizard guiding patients through
              one focused decision per screen (Service → Doctor → Date → Slot →
              Details → Review → Confirmation).
            </p>
          </div>

          {/* Low-fi Wireframe Representation */}
          <div
            aria-label="Low-fidelity wireframe of Step-by-Step Booking Interface"
            className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 space-y-3"
          >
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Low-Fi Wireframe · Guided Wizard
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className={`h-5 w-5 rounded-full text-[9px] font-bold flex items-center justify-center ${
                    n <= 2
                      ? "bg-teal-600 text-white"
                      : n === 3
                      ? "bg-sky-600 text-white ring-2 ring-sky-200"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
            <div className="h-3 w-36 bg-slate-300 rounded" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-12 rounded-lg border-2 border-sky-500 bg-sky-50 p-2 flex flex-col justify-center gap-1">
                <div className="h-2 w-16 bg-sky-400 rounded" />
                <div className="h-1.5 w-10 bg-sky-200 rounded" />
              </div>
              <div className="h-12 rounded-lg border border-slate-300 bg-white p-2 flex flex-col justify-center gap-1">
                <div className="h-2 w-14 bg-slate-300 rounded" />
                <div className="h-1.5 w-9 bg-slate-200 rounded" />
              </div>
            </div>
            <div className="flex justify-between pt-1">
              <div className="h-6 w-14 rounded bg-slate-200" />
              <div className="h-6 w-20 rounded bg-sky-600" />
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-700 flex-1">
            <div>
              <p className="font-bold text-slate-900">Main Interaction Flow</p>
              <p className="text-slate-600">Select service → Doctor → EAT Date → Live Slot → Patient info → Review → Receipt.</p>
            </div>
            <div>
              <p className="font-bold text-emerald-800">Strengths / Advantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Minimal cognitive load; ideal for first-time or elderly users.</li>
                <li>Excellent mobile touch ergonomics and screen-reader order.</li>
                <li>Catches errors immediately before advancing to the next step.</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-rose-800">Weaknesses / Disadvantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Requires multiple clicks for frequent power users.</li>
                <li>Cannot view multiple doctors&rsquo; weekly availability side by side.</li>
              </ul>
            </div>
            <div className="rounded-xl bg-teal-50 p-2.5 border border-teal-200 flex items-start gap-2">
              <Accessibility className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
              <p className="text-[11px] text-teal-900">
                <strong>Accessibility:</strong> Highest WCAG compliance — predictable Tab order, large single-column targets, clear `aria-current=&quot;step&quot;`.
              </p>
            </div>
          </div>
        </article>

        {/* Alternative 2 */}
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-slate-100 text-slate-700 px-3 py-1 text-xs font-semibold">
              Evaluated
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">ALT-02</span>
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Alternative 2: Calendar-Based Booking Interface
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              An interactive full-month/week matrix displaying open appointment
              blocks directly across all clinic doctors on one dense screen.
            </p>
          </div>

          {/* Low-fi Wireframe */}
          <div
            aria-label="Low-fidelity wireframe of Calendar-Based Booking Interface"
            className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 space-y-2.5"
          >
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Low-Fi Wireframe · Full Calendar Matrix
            </p>
            <div className="flex justify-between">
              <div className="h-4 w-24 bg-slate-300 rounded" />
              <div className="h-4 w-12 bg-slate-200 rounded" />
            </div>
            <div className="grid grid-cols-5 gap-1">
              {["M", "T", "W", "T", "F"].map((d, i) => (
                <div key={i} className="text-center text-[9px] font-bold text-slate-500">
                  {d}
                </div>
              ))}
              {Array.from({ length: 15 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-6 rounded border text-[8px] flex items-center justify-center ${
                    idx === 6
                      ? "bg-sky-600 border-sky-600 text-white"
                      : idx % 4 === 0
                      ? "bg-slate-200 border-slate-200 text-slate-400"
                      : "bg-white border-slate-300"
                  }`}
                >
                  {idx === 6 ? "10:00" : ""}
                </div>
              ))}
            </div>
            <div className="h-6 w-full rounded bg-slate-200" />
          </div>

          <div className="space-y-3 text-xs text-slate-700 flex-1">
            <div>
              <p className="font-bold text-slate-900">Main Interaction Flow</p>
              <p className="text-slate-600">Scan weekly grid → Click open cell → Pop-up modal asks for service &amp; patient details.</p>
            </div>
            <div>
              <p className="font-bold text-emerald-800">Strengths / Advantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Very fast for returning users who only care about open times.</li>
                <li>Great macro visibility for receptionists scanning weekly capacity.</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-rose-800">Weaknesses / Disadvantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Cramped horizontal scrolling and tiny tap targets on smartphones.</li>
                <li>Overwhelming for anxious patients or low-literacy users.</li>
                <li>Easy to mis-click wrong doctor column or service fee.</li>
              </ul>
            </div>
            <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-900">
                <strong>Accessibility:</strong> Difficult for screen readers and keyboard-only users navigating 2D grid cells; zoom breaks alignment.
              </p>
            </div>
          </div>
        </article>

        {/* Alternative 3 */}
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-slate-100 text-slate-700 px-3 py-1 text-xs font-semibold">
              Partially Integrated
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">ALT-03</span>
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-slate-900">
              Alternative 3: Dashboard-Based Booking Interface
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Requires users to authenticate into a unified workspace containing
              quick booking widgets, upcoming visits, clinic alerts, and profile
              controls simultaneously.
            </p>
          </div>

          {/* Low-fi Wireframe */}
          <div
            aria-label="Low-fidelity wireframe of Dashboard-Based Booking Interface"
            className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 space-y-2.5"
          >
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              Low-Fi Wireframe · Unified Workspace
            </p>
            <div className="grid grid-cols-4 gap-2">
              <div className="col-span-1 space-y-1.5 bg-slate-200/80 p-1.5 rounded">
                <div className="h-2.5 bg-slate-400 rounded" />
                <div className="h-2 bg-slate-300 rounded" />
                <div className="h-2 bg-slate-300 rounded" />
                <div className="h-2 bg-slate-300 rounded" />
              </div>
              <div className="col-span-3 space-y-2">
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-10 bg-white border border-slate-300 rounded p-1.5">
                    <div className="h-2 w-10 bg-teal-400 rounded" />
                  </div>
                  <div className="h-10 bg-white border border-slate-300 rounded p-1.5">
                    <div className="h-2 w-10 bg-sky-400 rounded" />
                  </div>
                </div>
                <div className="h-12 bg-white border border-slate-300 rounded p-2 space-y-1">
                  <div className="h-2 w-24 bg-slate-300 rounded" />
                  <div className="h-2 w-full bg-slate-200 rounded" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-700 flex-1">
            <div>
              <p className="font-bold text-slate-900">Main Interaction Flow</p>
              <p className="text-slate-600">Sign up / Login first → Open dashboard → Click Quick Book widget → Manage history in tabs.</p>
            </div>
            <div>
              <p className="font-bold text-emerald-800">Strengths / Advantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Excellent ongoing management for repeat patients and clinic staff.</li>
                <li>Centralizes past visits, status updates, and profile info.</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-rose-800">Weaknesses / Disadvantages</p>
              <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                <li>Login wall creates friction for first-time urgent outpatient bookings.</li>
                <li>More visual widgets can distract non-technical visitors.</li>
              </ul>
            </div>
            <div className="rounded-xl bg-sky-50 p-2.5 border border-sky-200 flex items-start gap-2">
              <Accessibility className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" />
              <p className="text-[11px] text-sky-900">
                <strong>Accessibility:</strong> Good if landmarks (`nav`, `main`) are clean, though dense panels raise reading overhead.
              </p>
            </div>
          </div>
        </article>
      </div>

      {/* COMPARISON MATRIX */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          HCI Principles Comparison Matrix
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Evaluation Criterion</th>
                <th className="px-5 py-3.5 font-bold text-teal-800 bg-teal-50/70">
                  Alt 1: Step-by-Step ★
                </th>
                <th className="px-5 py-3.5 font-semibold">Alt 2: Calendar Matrix</th>
                <th className="px-5 py-3.5 font-semibold">Alt 3: Dashboard-First</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATRIX_ROWS.map((row, idx) => (
                <tr
                  key={row.criterion}
                  className={idx === MATRIX_ROWS.length - 1 ? "bg-slate-50 font-bold" : ""}
                >
                  <td className="px-5 py-3.5 text-slate-800">{row.criterion}</td>
                  <td className="px-5 py-3.5 font-bold text-teal-800 bg-teal-50/40">
                    {row.alt1}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{row.alt2}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.alt3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* JUSTIFICATION */}
      <section className="rounded-3xl bg-teal-50 border border-teal-200 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-teal-900 font-heading font-bold text-xl">
          <CheckCircle2 className="h-6 w-6 text-teal-700" />
          Why Alternative 1 (Hybrid with Role Dashboards) Was Selected
        </div>
        <p className="text-sm text-teal-950 leading-relaxed max-w-4xl">
          <strong>Alternative 1: Simple Step-by-Step Booking Interface</strong>{" "}
          achieved the highest score (33 / 35) for CarePoint Outpatient Clinic
          because our primary users include mobile-first Kenyan patients and
          older adults with limited digital literacy who must book reliably even
          on slower connections. Breaking scheduling into seven small, forgiving
          steps eliminates cognitive overload and prevents costly double-booking
          mistakes.
        </p>
        <p className="text-sm text-teal-950 leading-relaxed max-w-4xl">
          To address Alternative 1&rsquo;s lower speed for returning patients and
          clinic staff, we thoughtfully paired it with{" "}
          <strong>Alternative 3&rsquo;s dedicated post-login dashboards</strong>{" "}
          for Patients, Receptionists, Doctors, and Administrators — giving the
          best of both worlds without putting a login barrier in front of new
          visitors.
        </p>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
        >
          Experience the Selected Step-by-Step Design
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* GUIDING QUESTIONS EVALUATION (Course Guide Slide 10) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-xl font-bold text-slate-900">
          Course Guide Evaluation: 8 Guiding Questions Check
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { q: "Meets main user goal?", a: "Yes — books, confirms, and manages outpatient slots in 7 clear steps." },
            { q: "Simple & understandable?", a: "Yes — one focused decision per screen with plain healthcare terms." },
            { q: "Provides clear feedback?", a: "Yes — step progress bar, loading spinners, toast alerts, and reference slip." },
            { q: "Prevents & recovers from errors?", a: "Yes — disabled booked slots, inline field checks, and HTTP 409 slot recovery." },
            { q: "Supports users with disabilities?", a: "Yes — WCAG 2.1 AA contrast, skip link, keyboard focus rings, ARIA labels." },
            { q: "Works on low-cost devices / poor data?", a: "Yes — lightweight responsive pages with minimal client payload." },
            { q: "Avoids manipulation or exclusion?", a: "Yes — transparent KES fees upfront, no dark patterns, guest booking allowed." },
            { q: "Appropriate for local context?", a: "Yes — Nairobi clinic setting, Kenyan Shillings (KES), East Africa Time (EAT)." },
          ].map((item) => (
            <div key={item.q} className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <p className="font-heading font-bold text-slate-900">{item.q}</p>
              <p className="text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
