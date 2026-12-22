"use client";

import useSWR from "swr";
import { HeartHandshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetcher } from "@/lib/fetcher";
import { formatCurrency, formatRelativeTime } from "@/lib/format";

interface DonationRecord {
  id: number;
  amount: number;
  currency: string;
  purpose: string;
  message: string | null;
  isAnonymous: boolean;
  status: string;
  createdAt: string;
  donorDisplayName: string;
  graduationYear: number | null;
}

interface DonationsResponse {
  donations: DonationRecord[];
  total: number;
  stats: { totalRaised: number; completedCount: number };
}

export function DonationsList() {
  const { data, isLoading } = useSWR<DonationsResponse>("/api/donations?limit=12", apiFetcher);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    );
  }

  const donations = data?.donations ?? [];
  if (donations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
        No contributions recorded yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      {donations.map((donation) => (
        <div
          key={donation.id}
          className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-gold">
              <HeartHandshake className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">
                {donation.donorDisplayName}
                {donation.graduationYear && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    ’{String(donation.graduationYear).slice(-2)}
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {donation.purpose} · {formatRelativeTime(donation.createdAt)}
              </p>
              {donation.message && (
                <p className="mt-1 text-xs italic text-muted-foreground">“{donation.message}”</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-center">
            <Badge variant="outline" className="text-[10px]">
              {donation.status}
            </Badge>
            <span className="font-serif text-lg font-medium tabular-nums text-foreground">
              {formatCurrency(donation.amount, donation.currency)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
