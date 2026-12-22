"use client";

import Link from "next/link";
import Image from "next/image";
import useSWR from "swr";
import { Plus, HeartHandshake, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { DonationsList } from "@/components/DonationsList";
import { apiFetcher } from "@/lib/fetcher";
import { formatCurrency } from "@/lib/format";

interface Campaign {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  goalAmount: number;
  raisedAmount: number;
  imageUrl: string | null;
  donorCount: number;
}

export default function DonationsPage() {
  const { data, isLoading } = useSWR<{ campaigns: Campaign[] }>("/api/campaigns", apiFetcher);
  const campaigns = data?.campaigns ?? [];
  const totalRaised = campaigns.reduce((sum, c) => sum + c.raisedAmount, 0);
  const totalGoal = campaigns.reduce((sum, c) => sum + c.goalAmount, 0);

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Advancement"
        title="Giving & Campaigns"
        description="Support scholarships, open laboratories, and fellowships shaped by our alumni community."
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild className="gap-1.5">
              <Link href="/donations/create">
                <Plus className="h-4 w-4" /> Launch campaign
              </Link>
            </Button>
            <Button asChild className="gap-1.5">
              <Link href="/donations/donate">
                <HeartHandshake className="h-4 w-4" /> Make a gift
              </Link>
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-background px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total raised</p>
            <p className="mt-1 font-serif text-3xl font-medium tabular-nums text-foreground">
              {formatCurrency(totalRaised)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Combined goal</p>
            <p className="mt-1 font-serif text-3xl font-medium tabular-nums text-foreground">
              {formatCurrency(totalGoal)}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Active campaigns</p>
            <p className="mt-1 font-serif text-3xl font-medium tabular-nums text-foreground">
              {campaigns.length}
            </p>
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        <section>
          <h2 className="font-serif text-2xl font-medium text-foreground">Active campaigns</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} className="h-96 rounded-xl" />)
            ) : (
              campaigns.map((campaign) => {
                const percent = Math.min(100, Math.round((campaign.raisedAmount / campaign.goalAmount) * 100));
                return (
                  <Card key={campaign.id} className="flex flex-col overflow-hidden border-border bg-card">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      <Image
                        src={campaign.imageUrl || "/images/giving-lab.jpg"}
                        alt={campaign.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <CardContent className="flex flex-1 flex-col p-6">
                      <Badge variant="secondary" className="w-fit text-[11px]">
                        {campaign.category}
                      </Badge>
                      <h3 className="mt-3 font-serif text-xl font-medium text-foreground">
                        {campaign.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {campaign.description}
                      </p>

                      <div className="mt-5">
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="font-semibold tabular-nums text-foreground">
                            {formatCurrency(campaign.raisedAmount)}
                          </span>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {percent}% of {formatCurrency(campaign.goalAmount)}
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-gold transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                          {campaign.donorCount} {campaign.donorCount === 1 ? "gift" : "gifts"} recorded
                        </p>
                      </div>

                      <div className="mt-auto pt-5">
                        <Button asChild className="w-full gap-1.5">
                          <Link href={`/donations/donate?campaignId=${campaign.id}`}>
                            Support campaign <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-serif text-2xl font-medium text-foreground">Recent contributions</h2>
          </div>
          <DonationsList />
        </section>
      </div>
    </div>
  );
}
