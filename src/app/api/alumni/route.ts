import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSkills, requireAdmin, serializeSkills, userPublicSelect } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import bcrypt from "bcryptjs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "24", 10) || 24));
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const department = (searchParams.get("department") || "").trim().toLowerCase();
    const graduationYearParam = searchParams.get("graduationYear");
    const mentorsOnly = searchParams.get("mentors") === "true";

    const users = await prisma.user.findMany({
      where: {
        ...(graduationYearParam && graduationYearParam !== "all"
          ? { graduationYear: Number.parseInt(graduationYearParam, 10) || undefined }
          : {}),
        ...(mentorsOnly ? { isMentor: true } : {}),
      },
      select: userPublicSelect,
      orderBy: [{ isVerified: "desc" }, { name: "asc" }],
    });

    const formatted = users.map((u) => ({
      ...u,
      skills: parseSkills(u.skills),
      createdAt: u.createdAt.toISOString(),
    }));

    const filtered = formatted.filter((u) => {
      if (department && department !== "all") {
        if (!u.department?.toLowerCase().includes(department)) return false;
      }
      if (search) {
        const haystack = [
          u.name,
          u.department,
          u.currentJobTitle,
          u.currentCompany,
          u.location,
          u.bio,
          ...u.skills,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const alumni = filtered.slice((page - 1) * limit, page * limit);

    const departments = Array.from(new Set(formatted.map((u) => u.department).filter(Boolean))).sort();
    const graduationYears = Array.from(
      new Set(formatted.map((u) => u.graduationYear).filter((y): y is number => typeof y === "number"))
    ).sort((a, b) => b - a);

    return NextResponse.json({
      alumni,
      total,
      page,
      totalPages,
      filters: { departments, graduationYears },
    });
  } catch (error) {
    console.error("Error fetching alumni:", error);
    return NextResponse.json({ error: "Failed to load alumni directory" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid alumni data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const created = await prisma.user.create({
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
        skills: serializeSkills(null),
        isMentor: Boolean(data.isMentor),
        isVerified: true,
      },
      select: userPublicSelect,
    });

    return NextResponse.json(
      { ...created, skills: parseSkills(created.skills), createdAt: created.createdAt.toISOString() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating alumni:", error);
    return NextResponse.json({ error: "Failed to create alumni record" }, { status: 500 });
  }
}
