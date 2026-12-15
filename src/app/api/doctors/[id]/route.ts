import { NextResponse } from "next/server";
import { db } from "@/db";
import { doctors } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const patchSchema = z.object({
  fullName: z.string().min(3).max(120).optional(),
  specialty: z.string().min(3).max(120).optional(),
  qualifications: z.string().min(2).max(120).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  slotDurationMinutes: z.coerce.number().int().min(15).max(60).optional(),
  availableDays: z.string().optional(),
  isAvailable: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }
    const { id } = await context.params;
    const doctorId = Number(id);
    if (!Number.isInteger(doctorId)) {
      return NextResponse.json({ error: "Invalid doctor ID." }, { status: 400 });
    }
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update." },
        { status: 400 }
      );
    }
    const [updated] = await db
      .update(doctors)
      .set(parsed.data)
      .where(eq(doctors.id, doctorId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }
    return NextResponse.json({ doctor: updated });
  } catch (err) {
    console.error("PATCH /api/doctors/[id] error", err);
    return NextResponse.json({ error: "Could not update doctor." }, { status: 500 });
  }
}
