import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { formatSafeUser, setAuthCookie, userSelfSelect } from "@/lib/auth";
import { signSessionToken } from "@/lib/jwt";
import { registerSchema } from "@/lib/validators";
import { sendWelcomeEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your registration details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "USER",
        accountType: data.accountType,
        graduationYear: data.graduationYear ?? null,
        department: data.department || null,
        currentJobTitle: data.currentJobTitle || null,
        currentCompany: data.currentCompany || null,
        location: data.location || null,
        isMentor: Boolean(data.isMentor),
      },
      select: userSelfSelect,
    });

    sendWelcomeEmail(user.email, { name: user.name }).catch(() => {});

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      accountType: user.accountType,
    });

    const response = NextResponse.json(
      { message: "Account created", user: formatSafeUser(user) },
      { status: 201 }
    );
    return setAuthCookie(response, token, request);
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Unable to create account right now" }, { status: 500 });
  }
}
