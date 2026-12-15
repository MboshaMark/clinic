import { NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("all") === "true";

    const rows = includeInactive
      ? await db.select().from(services).orderBy(asc(services.id))
      : await db
          .select()
          .from(services)
          .where(eq(services.isActive, true))
          .orderBy(asc(services.id));

    return NextResponse.json({ services: rows });
  } catch (err) {
    console.error("GET /api/services error", err);
    return NextResponse.json(
      { error: "Failed to load medical services." },
      { status: 500 }
    );
  }
}

const createServiceSchema = z.object({
  name: z.string().min(3).max(120),
  category: z.string().min(2).max(60),
  description: z.string().min(10).max(500),
  durationMinutes: z.coerce.number().int().min(10).max(180),
  feeKes: z.coerce.number().int().min(100).max(100000),
  iconName: z.string().default("Stethoscope"),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }
    const body = await req.json();
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid service details." },
        { status: 400 }
      );
    }
    const slug =
      parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    const [created] = await db
      .insert(services)
      .values({ ...parsed.data, slug, isActive: true })
      .returning();

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/services error", err);
    return NextResponse.json(
      { error: "Could not create service." },
      { status: 500 }
    );
  }
}
