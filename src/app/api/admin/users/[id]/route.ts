import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { adminUpdateUserSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id } = await params;
  const userId = Number.parseInt(id, 10);
  if (Number.isNaN(userId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(parsed.data.isVerified !== undefined && { isVerified: parsed.data.isVerified }),
      ...(parsed.data.role !== undefined && { role: parsed.data.role }),
      ...(parsed.data.isMentor !== undefined && { isMentor: parsed.data.isMentor }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountType: true,
      isVerified: true,
      isMentor: true,
    },
  });

  return NextResponse.json({ user: updated });
}
