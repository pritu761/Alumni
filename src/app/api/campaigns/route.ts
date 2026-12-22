import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { createCampaignSchema } from "@/lib/validators";
import { slugify } from "@/lib/format";

export async function GET() {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: { isActive: true },
      include: {
        createdBy: { select: { id: true, name: true } },
        _count: { select: { donations: { where: { status: "COMPLETED" } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      campaigns: campaigns.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        category: c.category,
        goalAmount: c.goalAmount,
        raisedAmount: c.raisedAmount,
        imageUrl: c.imageUrl,
        donorCount: c._count.donations,
        createdBy: c.createdBy,
        createdAt: c.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Error loading campaigns:", error);
    return NextResponse.json({ error: "Failed to load campaigns" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createCampaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid campaign details" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.title) || "campaign";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const campaign = await prisma.campaign.create({
      data: {
        slug,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        goalAmount: parsed.data.goalAmount,
        raisedAmount: 0,
        imageUrl: parsed.data.imageUrl || "/images/giving-lab.jpg",
        createdById: auth.session.userId,
      },
    });

    return NextResponse.json(campaign, { status: 201 });
  } catch (error) {
    console.error("Error creating campaign:", error);
    return NextResponse.json({ error: "Failed to create campaign" }, { status: 500 });
  }
}
