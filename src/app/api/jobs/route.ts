import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, parseSkills, requireAuth, serializeSkills } from "@/lib/auth";
import { createJobSchema } from "@/lib/validators";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const session = await getSession(request);
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const jobType = searchParams.get("jobType");

    const where: Prisma.JobWhereInput = { isActive: true };
    if (jobType && jobType !== "ALL") {
      where.jobType = jobType as Prisma.EnumJobTypeFilter["equals"];
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        postedBy: {
          select: { id: true, name: true, currentCompany: true, graduationYear: true },
        },
        _count: { select: { applications: true } },
        ...(session
          ? {
              applications: { where: { userId: session.userId }, select: { id: true, status: true } },
              savedBy: { where: { userId: session.userId }, select: { id: true } },
            }
          : {}),
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    const formatted = jobs
      .map((job) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        jobType: job.jobType,
        salaryRange: job.salaryRange,
        description: job.description,
        requirements: job.requirements,
        skills: parseSkills(job.skills),
        applyUrl: job.applyUrl,
        featured: job.featured,
        createdAt: job.createdAt.toISOString(),
        postedBy: job.postedBy,
        applicationCount: job._count.applications,
        hasApplied: session ? Array.isArray(job.applications) && job.applications.length > 0 : false,
        isSaved: session ? Array.isArray(job.savedBy) && job.savedBy.length > 0 : false,
      }))
      .filter((job) => {
        if (!search) return true;
        return [job.title, job.company, job.location, job.description, ...job.skills]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(search);
      });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json({ error: "Failed to load jobs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid job posting" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const job = await prisma.job.create({
      data: {
        title: data.title,
        company: data.company,
        location: data.location,
        jobType: data.jobType,
        salaryRange: data.salaryRange || null,
        description: data.description,
        requirements: data.requirements || null,
        skills: serializeSkills(data.skills),
        applyUrl: data.applyUrl || null,
        featured: auth.session.role === "ADMIN" ? Boolean(data.featured) : false,
        postedById: auth.session.userId,
      },
    });

    return NextResponse.json({ ...job, skills: parseSkills(job.skills) }, { status: 201 });
  } catch (error) {
    console.error("Error creating job:", error);
    return NextResponse.json({ error: "Failed to post job" }, { status: 500 });
  }
}
