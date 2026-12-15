import { NextResponse } from "next/server";
import { db } from "@/db";
import { hciEvaluationLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  details: z.string().min(3).max(2000).optional(),
  severity: z.string().max(40).optional(),
  metricValue: z.string().max(80).optional(),
  status: z.string().max(40).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const logId = Number(id);
    if (!Number.isInteger(logId)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update." }, { status: 400 });
    }
    const [updated] = await db
      .update(hciEvaluationLogs)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(hciEvaluationLogs.id, logId))
      .returning();
    if (!updated) {
      return NextResponse.json({ error: "Entry not found." }, { status: 404 });
    }
    return NextResponse.json({ log: updated });
  } catch (err) {
    console.error("PATCH /api/hci/evaluations/[id] error", err);
    return NextResponse.json({ error: "Failed to update entry." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const logId = Number(id);
    if (!Number.isInteger(logId)) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    }
    await db.delete(hciEvaluationLogs).where(eq(hciEvaluationLogs.id, logId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/hci/evaluations/[id] error", err);
    return NextResponse.json({ error: "Failed to delete entry." }, { status: 500 });
  }
}
