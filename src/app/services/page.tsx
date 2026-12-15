import { db } from "@/db";
import { services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ServicesCatalogClient } from "@/components/ServicesCatalogClient";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const rows = await db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: "Our Services" }]} />
      <div className="max-w-3xl mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
          CarePoint Outpatient Services
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
          Medical Services &amp; Transparent KES Fees
        </h1>
        <p className="text-slate-600 mt-2 leading-relaxed">
          All consultations are scheduled in East Africa Time (EAT). Search by
          keyword or filter by care category to find the right appointment type
          for you or your family.
        </p>
      </div>
      <ServicesCatalogClient services={rows} />
    </div>
  );
}
