import { db } from "@/db";
import { hciEvaluationLogs } from "@/db/schema";
import { desc } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { EvaluationLogClient } from "@/components/EvaluationLogClient";
import { EvaluationProtocol } from "@/components/EvaluationProtocol";

export const dynamic = "force-dynamic";

export default async function HciPart5Page() {
  const logs = await db
    .select()
    .from(hciEvaluationLogs)
    .orderBy(desc(hciEvaluationLogs.updatedAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 5: Evaluation Documentation" },
        ]}
      />
      <HciSubnav />

      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Deliverable 5 · Editable Actual Evaluation Logbook
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900">
          Evaluation Documentation
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Evaluation protocol and database-backed logbook for recording actual usability testing, heuristic evaluation, and accessibility audit findings.
        </p>
      </header>

      <EvaluationProtocol />
      <EvaluationLogClient initialLogs={logs} />
    </div>
  );
}
