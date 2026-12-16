import { NextResponse } from "next/server";
import { db } from "@/db";
import { hciTeamMembers } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { resolveHciTeamMember } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rawMembers = await db
      .select()
      .from(hciTeamMembers)
      .orderBy(asc(hciTeamMembers.id));
    const members = rawMembers.map(resolveHciTeamMember);
    return NextResponse.json({ members });
  } catch (err) {
    console.error("GET /api/hci/team error", err);
    return NextResponse.json({ error: "Failed to load team members." }, { status: 500 });
  }
}

const patchMemberSchema = z.object({
  slug: z.string().min(1),
  displayName: z.string().min(2).max(120),
  roleTitle: z.string().min(2).max(120),
  studentIdPlaceholder: z.string().max(80),
  emailPlaceholder: z.string().max(120),
  profileLinkPlaceholder: z.string().max(200),
  responsibilities: z.string().max(600),
  bio: z.string().max(1000),
  initials: z.string().max(4).optional(),
});

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = patchMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid member data." },
        { status: 400 }
      );
    }
    const { slug, ...rest } = parsed.data;
    const [updated] = await db
      .update(hciTeamMembers)
      .set({ ...rest, updatedAt: new Date() })
      .where(eq(hciTeamMembers.slug, slug))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Team member not found." }, { status: 404 });
    }
    return NextResponse.json({ member: updated });
  } catch (err) {
    console.error("PATCH /api/hci/team error", err);
    return NextResponse.json({ error: "Failed to save member profile." }, { status: 500 });
  }
}
