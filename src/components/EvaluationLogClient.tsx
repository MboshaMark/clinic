"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Download,
  Printer,
  AlertCircle,
  ClipboardList,
  Save,
} from "lucide-react";
import { useToast } from "./ToastProvider";

export type EvalLog = {
  id: number;
  section: string;
  title: string;
  details: string;
  severity: string | null;
  metricValue: string | null;
  status: string;
};

const SECTIONS = [
  { key: "methodology", label: "Evaluation Methodology", prompt: "Record actual session protocol, tools, and testing dates conducted." },
  { key: "participant", label: "Participants & Environment", prompt: "Log anonymized participant codes (e.g., P1 — smartphone, 4G), never real names." },
  { key: "task", label: "Tasks Performed & Metrics", prompt: "Enter real completion time, success/fail status, and error count per task." },
  { key: "observation", label: "Observations", prompt: "Document notable user behaviours, hesitations, or think-aloud quotes." },
  { key: "usability_issue", label: "Usability Issues Identified", prompt: "Describe problem, heuristic violated, and severity (0–4)." },
  { key: "accessibility_finding", label: "Accessibility Findings", prompt: "Log keyboard focus, contrast, screen reader, or mobile zoom results." },
  { key: "user_feedback", label: "User Feedback", prompt: "Enter genuine participant comments gathered after testing." },
  { key: "recommendation", label: "Recommendations", prompt: "Document prioritized remedies linked to observed issues." },
  { key: "improvement", label: "Design Improvements Made", prompt: "Track implemented UI fixes after evaluation." },
] as const;

export function EvaluationLogClient({
  initialLogs,
}: {
  initialLogs: EvalLog[];
}) {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<EvalLog[]>(initialLogs);
  const [activeSection, setActiveSection] = useState<string>("methodology");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [severity, setSeverity] = useState("");
  const [metricValue, setMetricValue] = useState("");
  const [saving, setSaving] = useState(false);

  const sectionMeta = SECTIONS.find((s) => s.key === activeSection) ?? SECTIONS[0];
  const sectionLogs = logs.filter((l) => l.section === activeSection);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/hci/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: activeSection,
          title: title.trim(),
          details: details.trim(),
          severity: severity.trim(),
          metricValue: metricValue.trim(),
          status: "Recorded",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not save entry.", "error");
      } else {
        setLogs((prev) => [data.log, ...prev]);
        setTitle("");
        setDetails("");
        setSeverity("");
        setMetricValue("");
        showToast("Evaluation entry saved to PostgreSQL.", "success");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/hci/evaluations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLogs((prev) => prev.filter((l) => l.id !== id));
      showToast("Entry removed.", "info");
    }
  };

  const exportCsv = () => {
    const header = ["Section", "Title", "Details", "Severity", "Metric", "Status"];
    const rows = logs.map((l) => [
      l.section,
      `"${l.title.replace(/"/g, '""')}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      l.severity ?? "",
      l.metricValue ?? "",
      l.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CarePoint-HCI-Part5-Evaluation-Log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Integrity Alert */}
      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 text-sm text-sky-950">
          <AlertCircle className="h-5 w-5 text-sky-700 shrink-0 mt-0.5" />
          <p>
            <strong>No Fabricated Results:</strong> This logbook intentionally
            begins empty so your group can record authentic evaluation findings
            after testing. All entries persist safely in PostgreSQL.
          </p>
        </div>
        <div className="no-print flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={exportCsv}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white hover:bg-sky-100 disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-sky-900"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-semibold"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Section Grid Picker + Entry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="no-print lg:col-span-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            Evaluation Sections ({logs.length} total records)
          </p>
          {SECTIONS.map((s) => {
            const count = logs.filter((l) => l.section === s.key).length;
            const active = activeSection === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setActiveSection(s.key)}
                className={`w-full text-left rounded-xl px-4 py-3 border text-sm font-semibold flex items-center justify-between transition-colors ${
                  active
                    ? "bg-sky-600 border-sky-600 text-white shadow-xs"
                    : "bg-white border-slate-200 text-slate-700 hover:border-sky-300"
                }`}
              >
                <span>{s.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {/* Add Entry Form */}
          <form
            onSubmit={handleAdd}
            className="no-print rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4"
          >
            <div>
              <h2 className="font-heading font-bold text-lg text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-teal-600" />
                Add Actual Entry — {sectionMeta.label}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{sectionMeta.prompt}</p>
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Short heading (e.g., ${sectionMeta.label} #1)`}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Enter actual evidence. For task records include participant code, task ID, device, outcome, errors, and observations..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                placeholder="Severity / Priority (optional, e.g., 2 - Minor)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={metricValue}
                onChange={(e) => setMetricValue(e.target.value)}
                placeholder="Metric (e.g., 2m 15s · independent success · 1 error · ease 4/5)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Entry"}
            </button>
          </form>

          {/* Table of Entries */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-slate-900">
                Recorded Entries: {sectionMeta.label} ({sectionLogs.length})
              </h3>
            </div>
            {sectionLogs.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <ClipboardList className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="font-heading font-semibold text-slate-700">
                  No evaluation data entered yet
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Pending actual group testing. Use the form above after running
                  your usability, heuristic, or accessibility sessions.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Title</th>
                      <th className="px-4 py-3 font-semibold">Details</th>
                      <th className="px-4 py-3 font-semibold">Severity / Metric</th>
                      <th className="px-4 py-3 font-semibold text-right no-print">
                        Delete
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sectionLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900 align-top">
                          {l.title}
                        </td>
                        <td className="px-4 py-3 text-slate-700 align-top leading-relaxed">
                          {l.details}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 align-top whitespace-nowrap">
                          {l.severity && <p>Severity: {l.severity}</p>}
                          {l.metricValue && <p>Metric: {l.metricValue}</p>}
                          {!l.severity && !l.metricValue && "—"}
                        </td>
                        <td className="px-4 py-3 text-right align-top no-print">
                          <button
                            type="button"
                            onClick={() => handleDelete(l.id)}
                            aria-label={`Delete ${l.title}`}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
