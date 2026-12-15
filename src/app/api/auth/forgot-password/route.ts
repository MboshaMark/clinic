import { NextResponse } from "next/server";
import { db } from "@/db";
import { passwordResetRequests, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Please enter the email address linked to your account."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
        { status: 400 }
      );
    }
    const emailNormalized = parsed.data.email.trim().toLowerCase();
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, emailNormalized))
      .limit(1);

    // Academic prototype: return reset token directly in response so evaluator can test recovery without email server
    let demoResetToken: string | null = null;
    if (existing) {
      demoResetToken = `CP-RST-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      await db.insert(passwordResetRequests).values({
        email: emailNormalized,
        resetToken: demoResetToken,
        expiresAt: new Date(Date.now() + 1000 * 60 * 30), // 30 mins
      });
    }

    return NextResponse.json({
      message:
        "If an account matches that email, a password recovery code has been generated. (Demo prototype notice: live email delivery is disabled.)",
      demoResetToken,
    });
  } catch (err) {
    console.error("POST /api/auth/forgot-password error", err);
    return NextResponse.json(
      { error: "Unable to process recovery request." },
      { status: 500 }
    );
  }
}
