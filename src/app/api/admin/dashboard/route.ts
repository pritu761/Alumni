import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const [
      totalUsers,
      pendingVerifications,
      totalEvents,
      activeJobs,
      mentorshipCount,
      pendingMentorships,
      campaignCount,
      donationAgg,
      recentUsers,
      recentEvents,
      recentDonations,
      users,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isVerified: false } }),
      prisma.event.count(),
      prisma.job.count({ where: { isActive: true } }),
      prisma.mentorshipRequest.count(),
      prisma.mentorshipRequest.count({ where: { status: "PENDING" } }),
      prisma.campaign.count({ where: { isActive: true } }),
      prisma.donation.aggregate({ where: { status: "COMPLETED" }, _sum: { amount: true }, _count: { _all: true } }),
      prisma.user.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, accountType: true, createdAt: true },
      }),
      prisma.event.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, createdAt: true },
      }),
      prisma.donation.findMany({
        take: 6,
        where: { status: "COMPLETED" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          amount: true,
          purpose: true,
          isAnonymous: true,
          donorName: true,
          createdAt: true,
          user: { select: { name: true } },
        },
      }),
      prisma.user.findMany({
        orderBy: [{ isVerified: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountType: true,
          department: true,
          graduationYear: true,
          currentCompany: true,
          isVerified: true,
          isMentor: true,
          createdAt: true,
        },
      }),
    ]);

    const recentActivity = [
      ...recentUsers.map((u) => ({
        id: `user-${u.id}`,
        type: "user" as const,
        description: `${u.name} joined as ${u.accountType.toLowerCase()}`,
        timestamp: u.createdAt.toISOString(),
      })),
      ...recentEvents.map((e) => ({
        id: `event-${e.id}`,
        type: "event" as const,
        description: `Event created: ${e.title}`,
        timestamp: e.createdAt.toISOString(),
      })),
      ...recentDonations.map((d) => ({
        id: `donation-${d.id}`,
        type: "donation" as const,
        description: `${d.isAnonymous ? "Anonymous" : d.donorName || d.user.name} contributed $${d.amount.toLocaleString()} toward ${d.purpose || "General Support"}`,
        timestamp: d.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);

    return NextResponse.json({
      stats: {
        totalUsers,
        pendingVerifications,
        totalEvents,
        activeJobs,
        mentorshipCount,
        pendingMentorships,
        campaignCount,
        totalDonations: donationAgg._sum.amount ?? 0,
        completedDonations: donationAgg._count._all,
      },
      recentActivity,
      users: users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json({ error: "Failed to load admin dashboard" }, { status: 500 });
  }
}
