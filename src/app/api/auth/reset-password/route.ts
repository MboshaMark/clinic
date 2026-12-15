import { NextResponse } from "next/server";
import { db } from "@/db";
import { passwordResetRequests, users } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  token: z.string().min(4, "Please enter your recovery code."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400 }
      );
    }
    const [requestRow] = await db
      .select()
      .from(passwordResetRequests)
      .where(
        and(
          eq(passwordResetRequests.resetToken, parsed.data.token.trim().toUpperCase()),
          eq(passwordResetRequests.used, false),
          gt(passwordResetRequests.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!requestRow) {
      return NextResponse.json(
        { error: "Invalid or expired recovery code. Please request a new code." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await db
      .update(users)
      .set({ passwordHash })
      .where(eq(users.email, requestRow.email));

    await db
      .update(passwordResetRequests)
      .set({ used: true })
      .where(eq(passwordResetRequests.id, requestRow.id));

    return NextResponse.json({
      message: "Password updated successfully. You may now sign in with your new password.",
    });
  } catch (err) {
    console.error("POST /api/auth/reset-password error", err);
    return NextResponse.json(
      { error: "Could not reset password." },
      { status: 500 }
    );
  }
}
