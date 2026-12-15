import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { z } from "zod";

const schema = z.object({
  fullName: z.string().min(2, "Please enter your name.").max(120),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().max(40).optional().default(""),
  subject: z.string().min(3, "Please enter a subject.").max(150),
  message: z.string().min(10, "Please write a message (at least 10 characters).").max(2000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please complete all fields." },
        { status: 400 }
      );
    }
    const [saved] = await db.insert(contactMessages).values(parsed.data).returning();
    return NextResponse.json(
      {
        message: "Thank you for contacting CarePoint Outpatient Clinic. Your inquiry has been logged in this academic demonstration.",
        inquiry: saved,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/contact error", err);
    return NextResponse.json({ error: "Unable to send inquiry." }, { status: 500 });
  }
}
