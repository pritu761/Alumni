import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";
import { createEventSchema } from "@/lib/validators";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const session = await getSession(request);
    const { searchParams } = new URL(request.url);
    const upcoming = searchParams.get("upcoming") === "true";
    const category = searchParams.get("category");
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const where: Prisma.EventWhereInput = { isPublic: true };
    if (upcoming) {
      where.date = { gte: new Date() };
    }
    if (category && category !== "ALL") {
      where.category = category as Prisma.EnumEventCategoryFilter["equals"];
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        creator: {
          select: { id: true, name: true, currentJobTitle: true, currentCompany: true },
        },
        rsvps: {
          where: { status: "CONFIRMED" },
          select: { userId: true, status: true },
        },
      },
      orderBy: { date: upcoming ? "asc" : "desc" },
    });

    const filtered = search
      ? events.filter((event) =>
          [event.title, event.description, event.location, event.category]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(search)
        )
      : events;

    const result = filtered.map((event) => ({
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
      userRsvpStatus: session
        ? event.rsvps.find((r) => r.userId === session.userId)?.status ?? null
        : null,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json({ error: "Failed to load events" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description || null,
        category: data.category,
        location: data.location || (data.isVirtual ? "Online" : null),
        isVirtual: data.isVirtual,
        virtualUrl: data.virtualUrl || null,
        date: new Date(data.date),
        endDate: data.endDate && !Number.isNaN(Date.parse(data.endDate)) ? new Date(data.endDate) : null,
        capacity: data.capacity ?? null,
        price: data.price,
        isPublic: data.isPublic,
        imageUrl: data.imageUrl || "/images/event-summit.jpg",
        createdBy: auth.session.userId,
      },
      include: {
        creator: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
