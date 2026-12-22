import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { createDonationSchema } from "@/lib/validators";
import { sendEmail } from "@/lib/email";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "50", 10) || 50));
    const offset = Math.max(0, Number.parseInt(searchParams.get("offset") || "0", 10) || 0);
    const status = searchParams.get("status");

    const where: Prisma.DonationWhereInput = {};
    if (status && ["PENDING", "COMPLETED", "FAILED", "REFUNDED"].includes(status)) {
      where.status = status as Prisma.EnumPaymentStatusFilter["equals"];
    }

    const [donations, total, aggregate] = await Promise.all([
      prisma.donation.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, graduationYear: true } },
          campaign: { select: { id: true, title: true, slug: true } },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.donation.count({ where }),
      prisma.donation.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
        _count: { _all: true },
      }),
    ]);

    return NextResponse.json({
      donations: donations.map((d) => ({
        id: d.id,
        amount: d.amount,
        currency: d.currency,
        purpose: d.purpose || d.campaign?.title || "General Support",
        message: d.message,
        isAnonymous: d.isAnonymous,
        status: d.status,
        createdAt: d.createdAt.toISOString(),
        donorDisplayName: d.isAnonymous ? "Anonymous Supporter" : d.donorName || d.user.name,
        graduationYear: d.isAnonymous ? null : d.user.graduationYear,
        campaign: d.campaign,
      })),
      total,
      limit,
      offset,
      stats: {
        totalRaised: aggregate._sum.amount ?? 0,
        completedCount: aggregate._count._all,
      },
    });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json({ error: "Failed to load donations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createDonationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const result = await prisma.$transaction(async (tx) => {
      let campaignTitle: string | null = null;
      if (data.campaignId) {
        const campaign = await tx.campaign.findUnique({ where: { id: data.campaignId } });
        if (!campaign) {
          throw new Error("CAMPAIGN_NOT_FOUND");
        }
        campaignTitle = campaign.title;
        await tx.campaign.update({
          where: { id: campaign.id },
          data: { raisedAmount: { increment: data.amount } },
        });
      }

      return tx.donation.create({
        data: {
          userId: auth.session.userId,
          campaignId: data.campaignId ?? null,
          amount: data.amount,
          currency: data.currency,
          purpose: data.purpose || campaignTitle || "General Support",
          donorName: data.isAnonymous ? null : data.donorName || auth.session.name,
          donorEmail: data.donorEmail || auth.session.email,
          message: data.message || null,
          isAnonymous: data.isAnonymous,
          status: "COMPLETED",
          paymentId: `pledge_${Date.now().toString(36)}`,
        },
        include: { campaign: { select: { id: true, title: true } } },
      });
    });

    if (data.donorEmail && !data.isAnonymous) {
      sendEmail({
        to: data.donorEmail,
        template: "donation-confirmation",
        data: {
          donorName: data.donorName || auth.session.name,
          amount: data.amount.toFixed(2),
          currency: data.currency,
          cause: result.purpose,
          transactionId: result.paymentId || String(result.id),
          date: new Date().toLocaleDateString("en-US"),
        },
      }).catch(() => {});
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "CAMPAIGN_NOT_FOUND") {
      return NextResponse.json({ error: "Selected campaign was not found" }, { status: 404 });
    }
    console.error("Error creating donation:", error);
    return NextResponse.json({ error: "Failed to record donation" }, { status: 500 });
  }
}
