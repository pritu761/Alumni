"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { CheckCircle2, ShieldCheck, Users, Calendar, Briefcase, HeartHandshake, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetcher } from "@/lib/fetcher";
import { ACCOUNT_TYPE_LABELS, formatCurrency, formatRelativeTime } from "@/lib/format";

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  accountType: string;
  department: string | null;
  graduationYear: number | null;
  currentCompany: string | null;
  isVerified: boolean;
  isMentor: boolean;
  createdAt: string;
}

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    pendingVerifications: number;
    totalEvents: number;
    activeJobs: number;
    mentorshipCount: number;
    pendingMentorships: number;
    campaignCount: number;
    totalDonations: number;
    completedDonations: number;
  };
  recentActivity: Array<{
    id: string;
    type: "user" | "event" | "donation";
    description: string;
    timestamp: string;
  }>;
  users: AdminUserRow[];
}

export function AdminDashboard() {
  const { data, isLoading, mutate } = useSWR<AdminDashboardData>("/api/admin/dashboard", apiFetcher);
  const [busyId, setBusyId] = useState<number | null>(null);

  const toggleVerify = async (user: AdminUserRow) => {
    setBusyId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isVerified: !user.isVerified }),
      });
      if (!response.ok) {
        toast.error("Unable to update verification status");
        return;
      }
      toast.success(user.isVerified ? `Unverified ${user.name}` : `Verified ${user.name}`);
      await mutate();
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        Failed to load administrator console data.
      </div>
    );
  }

  const statCards = [
    {
      label: "Members",
      value: data.stats.totalUsers,
      sub: `${data.stats.pendingVerifications} awaiting verification`,
      icon: Users,
    },
    {
      label: "Events",
      value: data.stats.totalEvents,
      sub: `${data.stats.mentorshipCount} mentorship threads`,
      icon: Calendar,
    },
    {
      label: "Active roles",
      value: data.stats.activeJobs,
      sub: `${data.stats.campaignCount} active campaigns`,
      icon: Briefcase,
    },
    {
      label: "Total giving",
      value: formatCurrency(data.stats.totalDonations),
      sub: `${data.stats.completedDonations} completed gifts`,
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="border-border bg-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {card.label}
                  </p>
                  <Icon className="h-4 w-4 text-gold" />
                </div>
                <p className="mt-2 font-serif text-3xl font-medium tabular-nums text-foreground">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="font-serif text-xl font-medium">Member directory & verification</CardTitle>
            <CardDescription>Verify alumni records to display the verified badge across the network.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">Member</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Class</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3">
                      <p className="font-medium text-foreground">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-muted-foreground">
                      {ACCOUNT_TYPE_LABELS[u.accountType] || u.accountType}
                      {u.role === "ADMIN" && (
                        <Badge variant="outline" className="ml-1.5 text-[10px]">
                          Admin
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-xs tabular-nums text-muted-foreground">
                      {u.graduationYear ? `’${String(u.graduationYear).slice(-2)}` : "—"}
                    </td>
                    <td className="py-3 pr-3">
                      {u.isVerified ? (
                        <Badge className="gap-1 bg-gold/15 text-foreground border border-gold/40 hover:bg-gold/20">
                          <CheckCircle2 className="h-3 w-3 text-gold" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant={u.isVerified ? "ghost" : "outline"}
                        disabled={busyId === u.id}
                        onClick={() => toggleVerify(u)}
                      >
                        {u.isVerified ? "Revoke" : "Verify"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif text-xl font-medium">
              <ShieldCheck className="h-4 w-4 text-gold" /> Recent activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recentActivity.map((item) => (
              <div key={item.id} className="border-l-2 border-border pl-3.5">
                <p className="text-sm text-foreground">{item.description}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {formatRelativeTime(item.timestamp)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
