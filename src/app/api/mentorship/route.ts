import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, parseSkills, requireAuth } from "@/lib/auth";
import { createMentorshipSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");

    // Public mentors directory
    if (view === "mentors") {
      const mentors = await prisma.user.findMany({
        where: { isMentor: true },
        select: {
          id: true,
          name: true,
          graduationYear: true,
          department: true,
          currentJobTitle: true,
          currentCompany: true,
          location: true,
          bio: true,
          skills: true,
          isVerified: true,
        },
        orderBy: [{ isVerified: "desc" }, { name: "asc" }],
      });

      return NextResponse.json({
        mentors: mentors.map((m) => ({ ...m, skills: parseSkills(m.skills) })),
      });
    }

    const session = await getSession(request);
    if (!session) {
      return NextResponse.json({ requests: [], requiresAuth: true });
    }

    const isAdmin = session.role === "ADMIN";
    const requests = await prisma.mentorshipRequest.findMany({
      where: isAdmin
        ? {}
        : {
            OR: [{ mentorId: session.userId }, { menteeId: session.userId }],
          },
      include: {
        mentor: {
          select: {
            id: true,
            name: true,
            currentJobTitle: true,
            currentCompany: true,
            graduationYear: true,
            department: true,
          },
        },
        mentee: {
          select: {
            id: true,
            name: true,
            graduationYear: true,
            department: true,
            accountType: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      requests: requests.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Error fetching mentorship data:", error);
    return NextResponse.json({ error: "Failed to load mentorship data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createMentorshipSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid mentorship request" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.mentorId === auth.session.userId) {
      return NextResponse.json({ error: "You cannot request mentorship from yourself" }, { status: 400 });
    }

    const mentor = await prisma.user.findUnique({
      where: { id: data.mentorId },
      select: { id: true, name: true, isMentor: true },
    });
    if (!mentor) {
      return NextResponse.json({ error: "Selected mentor was not found" }, { status: 404 });
    }

    const mentorshipRequest = await prisma.mentorshipRequest.create({
      data: {
        mentorId: mentor.id,
        menteeId: auth.session.userId,
        subject: data.subject,
        message: data.message,
        area: data.area || null,
        goals: data.goals || null,
        timeline: data.timeline || null,
        status: "PENDING",
      },
      include: {
        mentor: { select: { id: true, name: true, currentJobTitle: true, currentCompany: true } },
        mentee: { select: { id: true, name: true, graduationYear: true, department: true } },
      },
    });

    return NextResponse.json(mentorshipRequest, { status: 201 });
  } catch (error) {
    console.error("Error creating mentorship request:", error);
    return NextResponse.json({ error: "Failed to send mentorship request" }, { status: 500 });
  }
}
