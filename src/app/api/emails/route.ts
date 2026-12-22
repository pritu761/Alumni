import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sendEmail, sendEventReminder, sendWelcomeEmail } from "@/lib/email";

const emailPayloadSchema = z.object({
  type: z.enum(["welcome", "event-reminder", "donation-confirmation"]),
  recipient: z.string().email(),
  data: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = emailPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email request" }, { status: 400 });
    }

    const { type, recipient, data = {} } = parsed.data;
    const result =
      type === "welcome"
        ? await sendWelcomeEmail(recipient, data)
        : type === "event-reminder"
          ? await sendEventReminder(recipient, data)
          : await sendEmail({ to: recipient, template: "donation-confirmation", data });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Email send error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
