import { NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, blockedSlots, doctors, services } from "@/db/schema";
import { and, desc, eq, ilike, ne, or } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") ?? "";
    const statusFilter = searchParams.get("status") ?? "";
    const doctorFilter = searchParams.get("doctorId") ?? "";
    const dateFilter = searchParams.get("date") ?? "";
    const search = (searchParams.get("search") ?? "").trim();
    const refLookup = (searchParams.get("ref") ?? "").trim();

    // Allow public lookup ONLY by exact reference number (for confirmation screen print/reload)
    if (!user && refLookup) {
      const rows = await db
        .select({
          id: appointments.id,
          referenceNo: appointments.referenceNo,
          patientName: appointments.patientName,
          patientPhone: appointments.patientPhone,
          patientEmail: appointments.patientEmail,
          serviceId: appointments.serviceId,
          serviceName: services.name,
          serviceFeeKes: services.feeKes,
          serviceDurationMinutes: services.durationMinutes,
          doctorId: appointments.doctorId,
          doctorName: doctors.fullName,
          doctorSpecialty: doctors.specialty,
          appointmentDate: appointments.appointmentDate,
          appointmentTime: appointments.appointmentTime,
          status: appointments.status,
          bookingSource: appointments.bookingSource,
          reasonForVisit: appointments.reasonForVisit,
          notes: appointments.notes,
          createdAt: appointments.createdAt,
        })
        .from(appointments)
        .innerJoin(services, eq(appointments.serviceId, services.id))
        .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
        .where(eq(appointments.referenceNo, refLookup))
        .limit(1);

      return NextResponse.json({ appointments: rows });
    }

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view appointments." },
        { status: 401 }
      );
    }

    const conditions = [];

    if (user.role === "patient" || scope === "mine") {
      conditions.push(
        or(
          eq(appointments.patientUserId, user.id),
          eq(appointments.patientEmail, user.email)
        )
      );
    } else if (user.role === "doctor") {
      // Find doctor linked to this user; fall back to Dr. Wanjiku (first doctor) if demo user
      const linkedDocs = await db
        .select({ id: doctors.id })
        .from(doctors)
        .where(eq(doctors.userId, user.id))
        .limit(1);
      if (linkedDocs[0]) {
        conditions.push(eq(appointments.doctorId, linkedDocs[0].id));
      } else {
        return NextResponse.json({ appointments: [] });
      }
    }

    if (statusFilter && statusFilter !== "all") {
      conditions.push(eq(appointments.status, statusFilter));
    }
    if (doctorFilter && doctorFilter !== "all" && Number.isInteger(Number(doctorFilter))) {
      conditions.push(eq(appointments.doctorId, Number(doctorFilter)));
    }
    if (dateFilter && /^\d{4}-\d{2}-\d{2}$/.test(dateFilter)) {
      conditions.push(eq(appointments.appointmentDate, dateFilter));
    }
    if (search) {
      conditions.push(
        or(
          ilike(appointments.patientName, `%${search}%`),
          ilike(appointments.referenceNo, `%${search}%`),
          ilike(appointments.patientPhone, `%${search}%`),
          ilike(appointments.patientEmail, `%${search}%`)
        )
      );
    }

    const query = db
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
        serviceDurationMinutes: services.durationMinutes,
        doctorId: appointments.doctorId,
        doctorName: doctors.fullName,
        doctorSpecialty: doctors.specialty,
        appointmentDate: appointments.appointmentDate,
        appointmentTime: appointments.appointmentTime,
        status: appointments.status,
        bookingSource: appointments.bookingSource,
        reasonForVisit: appointments.reasonForVisit,
        notes: appointments.notes,
        createdAt: appointments.createdAt,
        updatedAt: appointments.updatedAt,
      })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id));

    const rows =
      conditions.length > 0
        ? await query
            .where(and(...conditions))
            .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime))
        : await query.orderBy(
            desc(appointments.appointmentDate),
            desc(appointments.appointmentTime)
          );

    return NextResponse.json({ appointments: rows });
  } catch (err) {
    console.error("GET /api/appointments error", err);
    return NextResponse.json(
      { error: "Unable to load appointments right now." },
      { status: 500 }
    );
  }
}

const createBookingSchema = z.object({
  serviceId: z.coerce.number().int().positive("Please select a medical service."),
  doctorId: z.coerce.number().int().positive("Please choose a doctor."),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid appointment date."),
  appointmentTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Please select an available time slot."),
  patientName: z
    .string()
    .min(2, "Please enter the patient's full name.")
    .max(120),
  patientPhone: z
    .string()
    .min(7, "Please enter a valid contact phone number.")
    .max(40),
  patientEmail: z
    .string()
    .email("Please enter a valid email address for booking confirmation."),
  reasonForVisit: z.string().max(300).optional().default(""),
  bookingSource: z.enum(["online", "walk_in", "phone"]).optional().default("online"),
  notes: z.string().max(400).optional().default(""),
  status: z.enum(["pending", "confirmed"]).optional(),
});

function generateReferenceNo(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CP-${year}-${rand}`;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Please complete all required fields before confirming.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Verify service and doctor exist
    const [svc] = await db
      .select()
      .from(services)
      .where(eq(services.id, data.serviceId))
      .limit(1);
    if (!svc) {
      return NextResponse.json(
        { error: "Selected medical service was not found." },
        { status: 404 }
      );
    }

    const [doc] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, data.doctorId))
      .limit(1);
    if (!doc) {
      return NextResponse.json(
        { error: "Selected doctor was not found." },
        { status: 404 }
      );
    }

    // Check blocked slot
    const blocked = await db
      .select({ id: blockedSlots.id, reason: blockedSlots.reason })
      .from(blockedSlots)
      .where(
        and(
          eq(blockedSlots.doctorId, data.doctorId),
          eq(blockedSlots.slotDate, data.appointmentDate),
          eq(blockedSlots.slotTime, data.appointmentTime)
        )
      )
      .limit(1);

    if (blocked.length > 0) {
      return NextResponse.json(
        {
          error: `This time slot (${data.appointmentTime}) is unavailable (${blocked[0].reason || "Clinic Hold"}). Please select another available time.`,
          code: "SLOT_UNAVAILABLE",
        },
        { status: 409 }
      );
    }

    // Check existing non-cancelled appointment
    const clash = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, data.doctorId),
          eq(appointments.appointmentDate, data.appointmentDate),
          eq(appointments.appointmentTime, data.appointmentTime),
          ne(appointments.status, "cancelled")
        )
      )
      .limit(1);

    if (clash.length > 0) {
      return NextResponse.json(
        {
          error:
            "Sorry, that appointment slot was just booked by another patient. Please go back to Step 4 and pick an available slot.",
          code: "SLOT_CONFLICT",
        },
        { status: 409 }
      );
    }

    // Determine initial status (staff booking can immediately set confirmed)
    const isStaff =
      user && (user.role === "receptionist" || user.role === "admin");
    const initialStatus = isStaff && data.status ? data.status : "confirmed";

    let refNo = generateReferenceNo();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await db
        .select({ id: appointments.id })
        .from(appointments)
        .where(eq(appointments.referenceNo, refNo))
        .limit(1);
      if (exists.length === 0) break;
      refNo = generateReferenceNo();
    }

    const [created] = await db
      .insert(appointments)
      .values({
        referenceNo: refNo,
        patientUserId:
          user && user.role === "patient" ? user.id : null,
        patientName: data.patientName.trim(),
        patientPhone: data.patientPhone.trim(),
        patientEmail: data.patientEmail.trim().toLowerCase(),
        serviceId: data.serviceId,
        doctorId: data.doctorId,
        appointmentDate: data.appointmentDate,
        appointmentTime: data.appointmentTime,
        status: initialStatus,
        bookingSource: isStaff ? data.bookingSource : "online",
        reasonForVisit: data.reasonForVisit.trim(),
        notes: data.notes.trim(),
      })
      .returning();

    return NextResponse.json(
      {
        appointment: {
          ...created,
          serviceName: svc.name,
          serviceFeeKes: svc.feeKes,
          serviceDurationMinutes: svc.durationMinutes,
          doctorName: doc.fullName,
          doctorSpecialty: doc.specialty,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const pgErr = err as { code?: string };
    if (pgErr?.code === "23505") {
      return NextResponse.json(
        {
          error:
            "This time slot has just been booked. Please choose a different available time.",
          code: "SLOT_CONFLICT",
        },
        { status: 409 }
      );
    }
    console.error("POST /api/appointments error", err);
    return NextResponse.json(
      { error: "Unable to confirm appointment. Please try again." },
      { status: 500 }
    );
  }
}
