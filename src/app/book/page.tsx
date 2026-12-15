import { db } from "@/db";
import { doctors, services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BookingWizardClient } from "@/components/BookingWizardClient";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const activeServices = await db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.id));

  const allDoctors = await db
    .select()
    .from(doctors)
    .orderBy(asc(doctors.id));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: "Book Appointment" }]} />
      <div className="no-print mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
          CarePoint Online Scheduling · East Africa Time (EAT)
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
          Book an Outpatient Appointment
        </h1>
        <p className="text-slate-600 mt-2">
          Follow the seven guided steps below. Unavailable time slots are
          automatically locked to prevent double bookings.
        </p>
      </div>
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading booking wizard...</div>}>
        <BookingWizardClient services={activeServices} doctors={allDoctors} />
      </Suspense>
    </div>
  );
}
