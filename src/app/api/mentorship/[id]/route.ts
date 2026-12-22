import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { updateMentorshipSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  const { id } = await params;
  const requestId = Number.parseInt(id, 10);
  if (Number.isNaN(requestId)) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  const existing = await prisma.mentorshipRequest.findUnique({ where: { id: requestId } });
  if (!existing) {
    return NextResponse.json({ error: "Mentorship request not found" }, { status: 404 });
  }

  const isParticipant =
    existing.mentorId === auth.session.userId ||
    existing.menteeId === auth.session.userId ||
    auth.session.role === "ADMIN";
  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateMentorshipSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid status update" },
      { status: 400 }
    );
  }

  const updated = await prisma.mentorshipRequest.update({
    where: { id: requestId },
    data: {
      status: parsed.data.status,
      ...(parsed.data.responseNote !== undefined && { responseNote: parsed.data.responseNote }),
    },
    include: {
      mentor: { select: { id: true, name: true, currentJobTitle: true, currentCompany: true } },
      mentee: { select: { id: true, name: true, graduationYear: true, department: true } },
    },
  });

  return NextResponse.json(updated);
}
