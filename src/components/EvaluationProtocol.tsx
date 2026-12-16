import { ClipboardCheck, Users, Accessibility, SearchCheck } from "lucide-react";

const TASKS = [
  {
    id: "T1",
    role: "Patient",
    task: "Book a Paediatric Consultation with Dr. Esther Otieno for an upcoming weekday morning. Note the appointment reference number.",
  },
  {
    id: "T2",
    role: "Patient",
    task: "Sign in to the demo patient dashboard, reschedule an upcoming appointment to another available slot, and inspect the cancellation confirmation dialog.",
  },
  {
    id: "T3",
    role: "Receptionist role",
    task: "Find an appointment, filter the schedule by doctor, and register a walk-in patient without creating a double booking.",
  },
  {
    id: "T4",
    role: "Doctor role",
    task: "Open today's schedule (EAT), review an appointment, and update its status to Completed.",
  },
];

const SEVERITY = [
  ["0", "Not a usability problem"],
  ["1", "Cosmetic; no immediate impact"],
  ["2", "Minor; workaround is straightforward"],
  ["3", "Major; task completion is seriously affected"],
  ["4", "Critical; task cannot be completed or serious harm could result"],
];

export function EvaluationProtocol() {
  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm text-sky-950">
        <p className="font-bold">Purpose and integrity</p>
        <p className="mt-1 leading-relaxed">
          Use this protocol to evaluate the current CarePoint prototype. Part 4 contains the proposed plan; this Part 5 logbook is for evidence collected when the activities are actually carried out. Do not enter planned, assumed, or invented results as findings.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">Preliminary implementation-review finding</p>
          <span className="rounded-full border border-amber-300 bg-white px-2 py-0.5 text-xs font-semibold">Severity 3 · retest pending</span>
        </div>
        <p className="mt-2 leading-relaxed">
          The patient rescheduling flow sent a forced <code>confirmed</code> status with the new date and time. The API correctly rejected patients attempting to change appointment status, so a legitimate reschedule failed. The request has been corrected to send only the new date and time; manual regression testing is still required. This is a source-code inspection finding, not a participant-test result, and does not replace the group heuristic evaluation.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <Users className="h-5 w-5 text-sky-700" />
          <h2 className="mt-3 font-heading font-bold text-slate-900">1. Usability testing</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Conduct moderated think-aloud sessions with 6–8 representative participants across patient and clinic-staff roles. If classmates simulate staff roles, identify them as role-play participants rather than clinic employees.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <SearchCheck className="h-5 w-5 text-teal-700" />
          <h2 className="mt-3 font-heading font-bold text-slate-900">2. Heuristic evaluation</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Have 3–4 group members inspect the prototype independently against Nielsen&apos;s ten usability heuristics. Consolidate duplicate findings and agree a severity score for each distinct issue.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <Accessibility className="h-5 w-5 text-emerald-700" />
          <h2 className="mt-3 font-heading font-bold text-slate-900">3. Accessibility audit</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Manually check keyboard-only operation, visible focus, form labels, text contrast, 200% zoom, screen-reader landmarks, and status cues that do not rely on colour alone.
          </p>
        </article>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-sky-700" />
          <h2 className="font-heading text-lg font-bold text-slate-900">Usability test tasks</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {TASKS.map((task) => (
            <div key={task.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-sky-700 px-2 py-1 text-xs font-bold text-white">{task.id}</span>
                <span className="text-xs font-semibold uppercase tracking-wide text-teal-800">{task.role}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{task.task}</p>
            </div>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          Obtain consent before recording notes, give the participant the task wording, then observe without guiding them. Stop if they become uncomfortable. Use demo accounts and fictional records only; do not collect real patient or health information.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-heading font-bold text-slate-900">Record for every task</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
            <li>Anonymous participant code and role (e.g. P1, patient).</li>
            <li>Task ID, date, device and browser.</li>
            <li>Completed independently, completed with help, or not completed.</li>
            <li>Time taken, errors, assistance and notable hesitation.</li>
            <li>Post-task ease rating from 1 (very difficult) to 5 (very easy).</li>
          </ul>
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            Suggested metric field: <strong>2m 15s · independent success · 1 error · ease 4/5</strong>. Use one log entry per participant-task attempt.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-heading font-bold text-slate-900">Usability issue severity</h2>
          <div className="mt-3 space-y-2">
            {SEVERITY.map(([score, meaning]) => (
              <div key={score} className="flex items-start gap-3 text-sm">
                <span className="w-7 shrink-0 rounded-md bg-slate-100 px-2 py-1 text-center font-bold text-slate-800">{score}</span>
                <span className="pt-1 text-slate-600">{meaning}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
        <p className="font-bold">Before publishing the findings</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
          <li>Report actual participant numbers, dates and testing conditions.</li>
          <li>Calculate task completion from recorded attempts; distinguish independent success from assisted success.</li>
          <li>Compare observed results with Part 4 targets. A target is not a result.</li>
          <li>Keep participant identities out of the logbook and screenshots.</li>
          <li>Record limitations, including use of classmates as proxies where applicable.</li>
        </ul>
      </div>
    </section>
  );
}
