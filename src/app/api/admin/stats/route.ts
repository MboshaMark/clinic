import { NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, doctors, services, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getTodayEat } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const today = getTodayEat();
    const allAppts = await db
      .select({
        id: appointments.id,
        status: appointments.status,
        appointmentDate: appointments.appointmentDate,
        bookingSource: appointments.bookingSource,
        serviceName: services.name,
        serviceFeeKes: services.feeKes,
        doctorName: doctors.fullName,
      })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id));

    const allUsers = await db.select({ role: users.role }).from(users);
    const allDocs = await db
      .select({ id: doctors.id, isAvailable: doctors.isAvailable })
      .from(doctors);

    const kpis = {
      totalAppointments: allAppts.length,
      todayAppointments: allAppts.filter((a) => a.appointmentDate === today).length,
      confirmedAppointments: allAppts.filter((a) => a.status === "confirmed").length,
      completedAppointments: allAppts.filter((a) => a.status === "completed").length,
      pendingAppointments: allAppts.filter((a) => a.status === "pending").length,
      cancelledAppointments: allAppts.filter((a) => a.status === "cancelled").length,
      registeredPatients: allUsers.filter((u) => u.role === "patient").length,
      availableDoctors: allDocs.filter((d) => d.isAvailable).length,
      estimatedRevenueKes: allAppts
        .filter((a) => a.status === "confirmed" || a.status === "completed")
        .reduce((sum, a) => sum + a.serviceFeeKes, 0),
    };

    const byStatusMap = new Map<string, number>();
    const byServiceMap = new Map<string, number>();
    const byDoctorMap = new Map<string, number>();
    const bySourceMap = new Map<string, number>();

    for (const a of allAppts) {
      byStatusMap.set(a.status, (byStatusMap.get(a.status) ?? 0) + 1);
      byServiceMap.set(a.serviceName, (byServiceMap.get(a.serviceName) ?? 0) + 1);
      byDoctorMap.set(a.doctorName, (byDoctorMap.get(a.doctorName) ?? 0) + 1);
      bySourceMap.set(a.bookingSource, (bySourceMap.get(a.bookingSource) ?? 0) + 1);
    }

    const byStatus = Array.from(byStatusMap.entries()).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      count,
    }));
    const byService = Array.from(byServiceMap.entries()).map(([name, count]) => ({
      name: name.replace("Consultation", "").replace("General ", "Gen. ").trim(),
      fullName: name,
      count,
    }));
    const byDoctor = Array.from(byDoctorMap.entries()).map(([name, count]) => ({
      name: name.replace("Dr. ", ""),
      fullName: name,
      count,
    }));
    const bySource = Array.from(bySourceMap.entries()).map(([name, count]) => ({
      name: name === "walk_in" ? "Walk-in" : name.charAt(0).toUpperCase() + name.slice(1),
      count,
    }));

    return NextResponse.json({ kpis, byStatus, byService, byDoctor, bySource });
  } catch (err) {
    console.error("GET /api/admin/stats error", err);
    return NextResponse.json({ error: "Failed to load statistics." }, { status: 500 });
  }
}
