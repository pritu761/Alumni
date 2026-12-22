import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { rsvpSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = rsvpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid RSVP request" },
        { status: 400 }
      );
    }

    const { eventId, status } = parsed.data;
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { rsvps: { where: { status: "CONFIRMED" } } } } },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const existing = await prisma.eventRSVP.findUnique({
      where: { eventId_userId: { eventId, userId: auth.session.userId } },
    });

    if (
      status === "CONFIRMED" &&
      event.capacity &&
      existing?.status !== "CONFIRMED" &&
      event._count.rsvps >= event.capacity
    ) {
      return NextResponse.json({ error: "This event has reached full capacity" }, { status: 409 });
    }

    const rsvp = await prisma.eventRSVP.upsert({
      where: { eventId_userId: { eventId, userId: auth.session.userId } },
      update: { status },
      create: { eventId, userId: auth.session.userId, status },
    });

    const attendeeCount = await prisma.eventRSVP.count({
      where: { eventId, status: "CONFIRMED" },
    });

    return NextResponse.json({ rsvp, attendeeCount });
  } catch (error) {
    console.error("RSVP error:", error);
    return NextResponse.json({ error: "Failed to update RSVP" }, { status: 500 });
  }
}
