import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatSafeUser, getSession, requireAuth, serializeSkills, userSelfSelect } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: userSelfSelect,
  });

  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({ user: formatSafeUser(user) });
}

export async function PATCH(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.user.update({
      where: { id: auth.session.userId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.accountType !== undefined && { accountType: data.accountType }),
        ...(data.graduationYear !== undefined && { graduationYear: data.graduationYear }),
        ...(data.department !== undefined && { department: data.department || null }),
        ...(data.currentJobTitle !== undefined && { currentJobTitle: data.currentJobTitle || null }),
        ...(data.currentCompany !== undefined && { currentCompany: data.currentCompany || null }),
        ...(data.location !== undefined && { location: data.location || null }),
        ...(data.bio !== undefined && { bio: data.bio || null }),
        ...(data.skills !== undefined && { skills: serializeSkills(data.skills) }),
        ...(data.linkedIn !== undefined && { linkedIn: data.linkedIn || null }),
        ...(data.github !== undefined && { github: data.github || null }),
        ...(data.website !== undefined && { website: data.website || null }),
        ...(data.isMentor !== undefined && { isMentor: data.isMentor }),
      },
      select: userSelfSelect,
    });

    return NextResponse.json({ user: formatSafeUser(updated) });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
