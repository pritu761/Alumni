import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  const userId = auth.session.userId;

  try {
    const [
      rsvps,
      mentorshipsSent,
      mentorshipsReceived,
      donations,
      applications,
      savedJobs,
      postedJobs,
      upcomingEvents,
      alumniCount,
      mentorCount,
    ] = await Promise.all([
      prisma.eventRSVP.findMany({
        where: { userId, status: "CONFIRMED" },
        include: {
          event: { select: { id: true, title: true, date: true, location: true, category: true, isVirtual: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.mentorshipRequest.findMany({
        where: { menteeId: userId },
        include: { mentor: { select: { id: true, name: true, currentJobTitle: true, currentCompany: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.mentorshipRequest.findMany({
        where: { mentorId: userId },
        include: { mentee: { select: { id: true, name: true, graduationYear: true, department: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.donation.findMany({
        where: { userId },
        include: { campaign: { select: { id: true, title: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.jobApplication.findMany({
        where: { userId },
        include: { job: { select: { id: true, title: true, company: true, location: true, jobType: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.savedJob.findMany({
        where: { userId },
        include: { job: { select: { id: true, title: true, company: true, location: true, jobType: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.job.findMany({
        where: { postedById: userId },
        include: { _count: { select: { applications: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.event.findMany({
        where: { isPublic: true, date: { gte: new Date() } },
        orderBy: { date: "asc" },
        take: 4,
        select: { id: true, title: true, date: true, location: true, category: true, isVirtual: true },
      }),
      prisma.user.count(),
      prisma.user.count({ where: { isMentor: true } }),
    ]);

    const totalGiven = donations
      .filter((d) => d.status === "COMPLETED")
      .reduce((sum, d) => sum + d.amount, 0);

    const totalApplicants = postedJobs.reduce((sum, j) => sum + j._count.applications, 0);

    return NextResponse.json({
      stats: {
        eventsAttending: rsvps.length,
        mentorshipsSent: mentorshipsSent.length,
        mentorshipsReceived: mentorshipsReceived.length,
        totalGiven,
        applicationsSubmitted: applications.length,
        savedJobsCount: savedJobs.length,
        jobsPosted: postedJobs.length,
        totalApplicants,
        alumniCount,
        mentorCount,
      },
      rsvps: rsvps.map((r) => ({
        id: r.id,
        event: { ...r.event, date: r.event.date.toISOString() },
      })),
      mentorships: [...mentorshipsReceived.map((m) => ({ ...m, direction: "incoming" as const })), ...mentorshipsSent.map((m) => ({ ...m, direction: "outgoing" as const }))],
      donations: donations.map((d) => ({
        id: d.id,
        amount: d.amount,
        currency: d.currency,
        purpose: d.purpose || d.campaign?.title || "General Support",
        status: d.status,
        createdAt: d.createdAt.toISOString(),
      })),
      applications: applications.map((a) => ({
        id: a.id,
        status: a.status,
        createdAt: a.createdAt.toISOString(),
        job: a.job,
      })),
      savedJobs: savedJobs.map((s) => s.job),
      postedJobs: postedJobs.map((j) => ({
        id: j.id,
        title: j.title,
        company: j.company,
        location: j.location,
        jobType: j.jobType,
        isActive: j.isActive,
        applicationCount: j._count.applications,
        createdAt: j.createdAt.toISOString(),
      })),
      upcomingEvents: upcomingEvents.map((e) => ({ ...e, date: e.date.toISOString() })),
    });
  } catch (error) {
    console.error("Dashboard load error:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
