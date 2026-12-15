import { NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const patchSchema = z.object({
  name: z.string().min(3).max(120).optional(),
  category: z.string().min(2).max(60).optional(),
  description: z.string().min(10).max(500).optional(),
  durationMinutes: z.coerce.number().int().min(10).max(180).optional(),
  feeKes: z.coerce.number().int().min(100).max(100000).optional(),
  isActive: z.boolean().optional(),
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
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid service update." },
        { status: 400 }
      );
    }
    const [updated] = await db
      .update(services)
      .set(parsed.data)
      .where(eq(services.id, serviceId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error("PATCH /api/services/[id] error", err);
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }
    const { id } = await context.params;
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }
    const [updated] = await db
      .update(services)
      .set({ isActive: false })
      .where(eq(services.id, serviceId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, service: updated });
  } catch (err) {
    console.error("DELETE /api/services/[id] error", err);
    return NextResponse.json({ error: "Failed to deactivate service." }, { status: 500 });
  }
}
