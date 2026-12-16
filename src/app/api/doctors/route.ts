import { NextResponse } from "next/server";
import { db } from "@/db";
import { doctors } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.select().from(doctors).orderBy(asc(doctors.id));
    return NextResponse.json({ doctors: rows });
  } catch (err) {
    console.error("GET /api/doctors error", err);
    return NextResponse.json(
      { error: "Failed to load clinic doctors." },
      { status: 500 }
    );
  }
}

const createDoctorSchema = z.object({
  fullName: z.string().min(3).max(120),
  specialty: z.string().min(3).max(120),
  qualifications: z.string().min(2).max(120),
  bio: z.string().min(10).max(500),
  avatarUrl: z.string().default("/images/doctor-wanjiku.webp"),
  startTime: z.string().default("08:30"),
  endTime: z.string().default("17:00"),
  slotDurationMinutes: z.coerce.number().int().min(15).max(60).default(30),
  availableDays: z.string().default("[1,2,3,4,5]"),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }
    const body = await req.json();
    const parsed = createDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid doctor data." },
        { status: 400 }
      );
    }
    const [created] = await db
      .insert(doctors)
      .values({ ...parsed.data, isAvailable: true })
      .returning();
    return NextResponse.json({ doctor: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/doctors error", err);
    return NextResponse.json({ error: "Could not add doctor." }, { status: 500 });
  }
}
