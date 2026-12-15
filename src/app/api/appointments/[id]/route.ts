import { NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, blockedSlots, doctors, services } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const patchSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]).optional(),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  appointmentTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .optional(),
  doctorId: z.coerce.number().int().positive().optional(),
  notes: z.string().max(500).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    }
    const { id } = await context.params;
    const apptId = Number(id);
    if (!Number.isInteger(apptId)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }
    const [row] = await db
      .select({
        id: appointments.id,
        referenceNo: appointments.referenceNo,
        patientUserId: appointments.patientUserId,
        patientName: appointments.patientName,
        patientPhone: appointments.patientPhone,
        patientEmail: appointments.patientEmail,
        serviceId: appointments.serviceId,
        serviceName: services.name,
        serviceFeeKes: services.feeKes,
        doctorId: appointments.doctorId,
        doctorName: doctors.fullName,
        appointmentDate: appointments.appointmentDate,
        appointmentTime: appointments.appointmentTime,
        status: appointments.status,
        bookingSource: appointments.bookingSource,
        reasonForVisit: appointments.reasonForVisit,
        notes: appointments.notes,
      })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
      .where(eq(appointments.id, apptId))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }
    return NextResponse.json({ appointment: row });
  } catch (err) {
    console.error("GET /api/appointments/[id] error", err);
    return NextResponse.json({ error: "Failed to load appointment." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }
    const { id } = await context.params;
    const apptId = Number(id);
    if (!Number.isInteger(apptId)) {
      return NextResponse.json({ error: "Invalid appointment ID." }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(appointments)
      .where(eq(appointments.id, apptId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }

    // Role authorization check
    const isOwnerPatient =
      user.role === "patient" &&
      (existing.patientUserId === user.id || existing.patientEmail === user.email);
    const isStaff =
      user.role === "receptionist" ||
      user.role === "admin" ||
      user.role === "doctor";

    if (!isOwnerPatient && !isStaff) {
      return NextResponse.json(
        { error: "You do not have permission to modify this appointment." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update data." },
        { status: 400 }
      );
    }

    const updates = parsed.data;
    // Patients may only cancel or reschedule their own upcoming appointment
    if (user.role === "patient" && updates.status && updates.status !== "cancelled") {
      return NextResponse.json(
        { error: "Patients can only reschedule or cancel their appointment." },
        { status: 403 }
      );
    }

    const nextDoctorId = updates.doctorId ?? existing.doctorId;
    const nextDate = updates.appointmentDate ?? existing.appointmentDate;
    const nextTime = updates.appointmentTime ?? existing.appointmentTime;
    const nextStatus = updates.status ?? existing.status;

    const isChangingSlot =
      nextDoctorId !== existing.doctorId ||
      nextDate !== existing.appointmentDate ||
      nextTime !== existing.appointmentTime;

    if (isChangingSlot && nextStatus !== "cancelled") {
      const blocked = await db
        .select({ id: blockedSlots.id })
        .from(blockedSlots)
        .where(
          and(
            eq(blockedSlots.doctorId, nextDoctorId),
            eq(blockedSlots.slotDate, nextDate),
            eq(blockedSlots.slotTime, nextTime)
          )
        )
        .limit(1);

      if (blocked.length > 0) {
        return NextResponse.json(
          { error: "That time slot is blocked by the clinic schedule. Choose another slot." },
          { status: 409 }
        );
      }

      const clash = await db
        .select({ id: appointments.id })
        .from(appointments)
        .where(
          and(
            eq(appointments.doctorId, nextDoctorId),
            eq(appointments.appointmentDate, nextDate),
            eq(appointments.appointmentTime, nextTime),
            ne(appointments.status, "cancelled"),
            ne(appointments.id, apptId)
          )
        )
        .limit(1);

      if (clash.length > 0) {
        return NextResponse.json(
          { error: "That slot is already occupied. Please select a different date or time." },
          { status: 409 }
        );
      }
    }

    const [updated] = await db
      .update(appointments)
      .set({
        ...(updates.status ? { status: updates.status } : {}),
        ...(updates.appointmentDate ? { appointmentDate: updates.appointmentDate } : {}),
        ...(updates.appointmentTime ? { appointmentTime: updates.appointmentTime } : {}),
        ...(updates.doctorId ? { doctorId: updates.doctorId } : {}),
        ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, apptId))
      .returning();

    return NextResponse.json({ appointment: updated });
  } catch (err) {
    console.error("PATCH /api/appointments/[id] error", err);
    return NextResponse.json(
      { error: "Could not update appointment right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }
    const { id } = await context.params;
    const apptId = Number(id);
    if (!Number.isInteger(apptId)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }
    await db.delete(appointments).where(eq(appointments.id, apptId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/appointments/[id] error", err);
    return NextResponse.json({ error: "Failed to delete appointment." }, { status: 500 });
  }
}
