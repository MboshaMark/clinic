import { db } from "@/db";
import { appointments, doctors, hciEvaluationLogs, services } from "@/db/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HciSubnav } from "@/components/HciSubnav";
import { PresentationClient } from "@/components/PresentationClient";

export const dynamic = "force-dynamic";

export default async function HciPart6Page() {
  const [svcCount, docCount, apptCount, evalCount] = await Promise.all([
    db.select({ id: services.id }).from(services),
    db.select({ id: doctors.id }).from(doctors),
    db.select({ id: appointments.id }).from(appointments),
    db.select({ id: hciEvaluationLogs.id }).from(hciEvaluationLogs),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: "HCI Project", href: "/hci" },
          { label: "Part 6: Final Presentation" },
        ]}
      />
      <HciSubnav />

      <PresentationClient
        counts={{
          services: svcCount.length,
          doctors: docCount.length,
          appointments: apptCount.length,
          evaluationEntries: evalCount.length,
        }}
      />
    </div>
  );
}
