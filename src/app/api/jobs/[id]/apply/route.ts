import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jobApplySchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth.response;

  const { id } = await params;
  const jobId = Number.parseInt(id, 10);
  if (Number.isNaN(jobId)) {
    return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = jobApplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid application note" }, { status: 400 });
  }

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || !job.isActive) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const application = await prisma.jobApplication.upsert({
    where: { jobId_userId: { jobId, userId: auth.session.userId } },
    update: { note: parsed.data.note || null },
    create: {
      jobId,
      userId: auth.session.userId,
      note: parsed.data.note || null,
      status: "SUBMITTED",
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
