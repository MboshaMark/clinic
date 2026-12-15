import { NextResponse } from "next/server";
import { db } from "@/db";
import { blockedSlots, doctors } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: blockedSlots.id,
        doctorId: blockedSlots.doctorId,
        doctorName: doctors.fullName,
        slotDate: blockedSlots.slotDate,
        slotTime: blockedSlots.slotTime,
        reason: blockedSlots.reason,
      })
      .from(blockedSlots)
      .innerJoin(doctors, eq(blockedSlots.doctorId, doctors.id))
      .orderBy(desc(blockedSlots.slotDate));
    return NextResponse.json({ blockedSlots: rows });
  } catch (err) {
    console.error("GET /api/blocked-slots error", err);
    return NextResponse.json({ error: "Failed to load blocked slots." }, { status: 500 });
  }
}

const createSchema = z.object({
  doctorId: z.coerce.number().int().positive(),
  slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slotTime: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().max(120).optional().default("Clinic Schedule Hold"),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "admin" && user.role !== "receptionist")) {
      return NextResponse.json({ error: "Staff access required." }, { status: 403 });
    }
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid slot data." },
        { status: 400 }
      );
    }
    const [created] = await db.insert(blockedSlots).values(parsed.data).returning();
    return NextResponse.json({ blockedSlot: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/blocked-slots error", err);
    return NextResponse.json({ error: "Could not block slot." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "admin" && user.role !== "receptionist")) {
      return NextResponse.json({ error: "Staff access required." }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "Invalid slot ID." }, { status: 400 });
    }
    await db.delete(blockedSlots).where(eq(blockedSlots.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/blocked-slots error", err);
    return NextResponse.json({ error: "Could not remove blocked slot." }, { status: 500 });
  }
}
