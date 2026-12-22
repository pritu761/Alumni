import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const eventId = Number.parseInt(id, 10);
  if (Number.isNaN(eventId)) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  const session = await getSession(request);
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      creator: {
        select: { id: true, name: true, currentJobTitle: true, currentCompany: true, graduationYear: true },
      },
      rsvps: {
        where: { status: "CONFIRMED" },
        include: {
          user: { select: { id: true, name: true, graduationYear: true, department: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!event || !event.isPublic) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    location: event.location,
    isVirtual: event.isVirtual,
    virtualUrl: session ? event.virtualUrl : null,
    date: event.date.toISOString(),
    endDate: event.endDate?.toISOString() ?? null,
    capacity: event.capacity,
    price: event.price,
    imageUrl: event.imageUrl,
    creator: event.creator,
    attendeeCount: event.rsvps.length,
    attendees: event.rsvps.map((r) => r.user),
    userRsvpStatus: session
      ? event.rsvps.find((r) => r.userId === session.userId)?.status ?? null
      : null,
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  const { id } = await params;
  const eventId = Number.parseInt(id, 10);
  if (Number.isNaN(eventId)) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (event.createdBy !== auth.session.userId && auth.session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.event.delete({ where: { id: eventId } });
  return NextResponse.json({ ok: true });
}
