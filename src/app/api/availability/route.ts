import { NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, blockedSlots, doctors } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { generateTimeSlots } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = Number(searchParams.get("doctorId"));
    const date = searchParams.get("date") ?? "";
    const excludeAppointmentId = Number(searchParams.get("excludeId") ?? "0");

    if (!Number.isInteger(doctorId) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Please provide a valid doctorId and date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const [doctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, doctorId))
      .limit(1);

    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    // Check day of week (0 = Sun, 1 = Mon ... 6 = Sat)
    const [y, m, d] = date.split("-").map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    let allowedDays: number[] = [1, 2, 3, 4, 5];
    try {
      allowedDays = JSON.parse(doctor.availableDays);
    } catch {
      allowedDays = [1, 2, 3, 4, 5];
    }

    if (!doctor.isAvailable || !allowedDays.includes(weekday)) {
      return NextResponse.json({
        date,
        doctorId,
        isWorkingDay: false,
        slots: [],
      });
    }

    const allSlots = generateTimeSlots(
      doctor.startTime,
      doctor.endTime,
      doctor.slotDurationMinutes
    );

    const bookedRows = await db
      .select({
        id: appointments.id,
        appointmentTime: appointments.appointmentTime,
      })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          eq(appointments.appointmentDate, date),
          ne(appointments.status, "cancelled")
        )
      );

    const blockedRows = await db
      .select({
        slotTime: blockedSlots.slotTime,
        reason: blockedSlots.reason,
      })
      .from(blockedSlots)
      .where(
        and(
          eq(blockedSlots.doctorId, doctorId),
          eq(blockedSlots.slotDate, date)
        )
      );

    const bookedSet = new Set(
      bookedRows
        .filter((r) => r.id !== excludeAppointmentId)
        .map((r) => r.appointmentTime)
    );
    const blockedMap = new Map(
      blockedRows.map((b) => [b.slotTime, b.reason ?? "Unavailable"])
    );

    const slots = allSlots.map((time) => {
      if (bookedSet.has(time)) {
        return { time, available: false, reason: "Booked" };
      }
      if (blockedMap.has(time)) {
        return {
          time,
          available: false,
          reason: blockedMap.get(time) || "Clinic Hold",
        };
      }
      return { time, available: true, reason: null };
    });

    return NextResponse.json({
      date,
      doctorId,
      isWorkingDay: true,
      slots,
    });
  } catch (err) {
    console.error("GET /api/availability error", err);
    return NextResponse.json(
      { error: "Unable to check doctor availability right now." },
      { status: 500 }
    );
  }
}
