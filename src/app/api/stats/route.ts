import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [alumniCount, eventCount, mentorCount, jobCount, donationAggregate, upcomingEvents] =
      await Promise.all([
        prisma.user.count(),
        prisma.event.count({ where: { isPublic: true } }),
        prisma.user.count({ where: { isMentor: true } }),
        prisma.job.count({ where: { isActive: true } }),
        prisma.donation.aggregate({
          where: { status: "COMPLETED" },
          _sum: { amount: true },
        }),
        prisma.event.findMany({
          where: { isPublic: true, date: { gte: new Date() } },
          orderBy: { date: "asc" },
          take: 3,
          select: {
            id: true,
            title: true,
            category: true,
            location: true,
            isVirtual: true,
            date: true,
            imageUrl: true,
            _count: { select: { rsvps: true } },
          },
        }),
      ]);

    return NextResponse.json({
      stats: {
        alumniCount,
        eventCount,
        mentorCount,
        jobCount,
        totalRaised: donationAggregate._sum.amount ?? 0,
      },
      upcomingEvents,
    });
  } catch (error) {
    console.error("Stats fetch error:", error);
    return NextResponse.json(
      {
        stats: { alumniCount: 0, eventCount: 0, mentorCount: 0, jobCount: 0, totalRaised: 0 },
        upcomingEvents: [],
      },
      { status: 500 }
    );
  }
}
