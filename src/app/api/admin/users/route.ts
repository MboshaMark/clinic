import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.id));
    return NextResponse.json({ users: rows });
  } catch (err) {
    console.error("GET /api/admin/users error", err);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

const patchUserSchema = z.object({
  id: z.coerce.number().int().positive(),
  isActive: z.boolean().optional(),
  role: z.enum(["patient", "receptionist", "doctor", "admin"]).optional(),
});

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }
    const body = await req.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
    }
    const [updated] = await db
      .update(users)
      .set({
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        ...(parsed.data.role ? { role: parsed.data.role } : {}),
      })
      .where(eq(users.id, parsed.data.id))
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        isActive: users.isActive,
      });

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/admin/users error", err);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
