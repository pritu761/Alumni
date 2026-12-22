import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSkills, userPublicSelect } from "@/lib/auth";
import { fuzzySearchItems, type SearchEntityType } from "@/lib/search";

const ALLOWED_TYPES: SearchEntityType[] = ["alumni", "events", "jobs", "campaigns"];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const typeParam = (searchParams.get("type") || "alumni") as SearchEntityType;
    const entityType = ALLOWED_TYPES.includes(typeParam) ? typeParam : "alumni";
    const query = (searchParams.get("q") || "").trim();
    const limit = Math.min(60, Math.max(1, Number.parseInt(searchParams.get("limit") || "30", 10) || 30));

    if (entityType === "alumni") {
      const department = (searchParams.get("department") || "").trim().toLowerCase();
      const gradYearMin = Number.parseInt(searchParams.get("gradYearMin") || "", 10);
      const gradYearMax = Number.parseInt(searchParams.get("gradYearMax") || "", 10);

      const rows = await prisma.user.findMany({
        select: userPublicSelect,
        orderBy: { name: "asc" },
      });

      const formatted = rows
        .map((u) => ({ ...u, skills: parseSkills(u.skills), createdAt: u.createdAt.toISOString() }))
        .filter((u) => {
          if (department && department !== "all" && !u.department?.toLowerCase().includes(department)) return false;
          if (!Number.isNaN(gradYearMin) && (u.graduationYear ?? 0) < gradYearMin) return false;
          if (!Number.isNaN(gradYearMax) && (u.graduationYear ?? 9999) > gradYearMax) return false;
          return true;
        });

      const results = fuzzySearchItems("alumni", formatted, query, limit);
      const departments = Array.from(new Set(rows.map((u) => u.department).filter(Boolean))).sort();
      return NextResponse.json({ results, total: results.length, entityType, departments });
    }

    if (entityType === "events") {
      const category = (searchParams.get("category") || "").trim();
      const rows = await prisma.event.findMany({
        where: {
          isPublic: true,
          ...(category && category !== "ALL" ? { category: category as "REUNION" | "NETWORKING" | "CAREER" | "WORKSHOP" | "LECTURE" | "SOCIAL" } : {}),
        },
        include: {
          creator: { select: { id: true, name: true } },
          _count: { select: { rsvps: { where: { status: "CONFIRMED" } } } },
        },
        orderBy: { date: "asc" },
      });

      const formatted = rows.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        category: e.category,
        location: e.location,
        isVirtual: e.isVirtual,
        date: e.date.toISOString(),
        imageUrl: e.imageUrl,
        attendeeCount: e._count.rsvps,
      }));

      const results = fuzzySearchItems("events", formatted, query, limit);
      return NextResponse.json({ results, total: results.length, entityType });
    }

    if (entityType === "jobs") {
      const jobType = (searchParams.get("jobType") || "").trim();
      const rows = await prisma.job.findMany({
        where: {
          isActive: true,
          ...(jobType && jobType !== "ALL" ? { jobType: jobType as "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "CONTRACT" | "REMOTE" } : {}),
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      });

      const formatted = rows.map((j) => ({
        id: j.id,
        title: j.title,
        company: j.company,
        location: j.location,
        jobType: j.jobType,
        salaryRange: j.salaryRange,
        description: j.description,
        skills: parseSkills(j.skills),
      }));

      const results = fuzzySearchItems("jobs", formatted, query, limit);
      return NextResponse.json({ results, total: results.length, entityType });
    }

    const rows = await prisma.campaign.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    const formatted = rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      description: c.description,
      category: c.category,
      goalAmount: c.goalAmount,
      raisedAmount: c.raisedAmount,
      imageUrl: c.imageUrl,
    }));

    const results = fuzzySearchItems("campaigns", formatted, query, limit);
    return NextResponse.json({ results, total: results.length, entityType });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
