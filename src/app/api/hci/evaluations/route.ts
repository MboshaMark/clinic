import { NextResponse } from "next/server";
import { db } from "@/db";
import { hciEvaluationLogs } from "@/db/schema";
import { desc } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const logs = await db
      .select()
      .from(hciEvaluationLogs)
      .orderBy(desc(hciEvaluationLogs.updatedAt));
    return NextResponse.json({ logs });
  } catch (err) {
    console.error("GET /api/hci/evaluations error", err);
    return NextResponse.json({ error: "Failed to load evaluation logs." }, { status: 500 });
  }
}

const createLogSchema = z.object({
  section: z.enum([
    "methodology",
    "participant",
    "task",
    "observation",
    "usability_issue",
    "accessibility_finding",
    "user_feedback",
    "recommendation",
    "improvement",
  ]),
  title: z.string().min(2, "Please provide a short title.").max(180),
  details: z.string().min(3, "Please enter notes or findings.").max(2000),
  severity: z.string().max(40).optional().default(""),
  metricValue: z.string().max(80).optional().default(""),
  status: z.string().max(40).optional().default("Recorded"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid entry." },
        { status: 400 }
      );
    }
    const [created] = await db
      .insert(hciEvaluationLogs)
      .values(parsed.data)
      .returning();
    return NextResponse.json({ log: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/hci/evaluations error", err);
    return NextResponse.json({ error: "Could not save evaluation entry." }, { status: 500 });
  }
}
