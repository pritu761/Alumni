"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Search, Users, Calendar, Briefcase, HeartHandshake, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetcher } from "@/lib/fetcher";
import { EVENT_CATEGORY_LABELS, formatCurrency, formatDate, getInitials, JOB_TYPE_LABELS } from "@/lib/format";

type EntityType = "alumni" | "events" | "jobs" | "campaigns";

const tabs: Array<{ id: EntityType; label: string; icon: typeof Users }> = [
  { id: "alumni", label: "Alumni", icon: Users },
  { id: "events", label: "Events", icon: Calendar },
  { id: "jobs", label: "Jobs", icon: Briefcase },
  { id: "campaigns", label: "Campaigns", icon: HeartHandshake },
];

export function AdvancedSearch() {
  const [entityType, setEntityType] = useState<EntityType>("alumni");
  const [query, setQuery] = useState("");

  const params = new URLSearchParams({ type: entityType });
  if (query.trim()) params.set("q", query.trim());

  const { data, isLoading } = useSWR<{ results: Array<Record<string, unknown>>; total: number }>(
    `/api/search?${params.toString()}`,
    apiFetcher
  );

  const results = data?.results ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${entityType}...`}
            className="h-11 bg-card pl-10 text-base"
            aria-label="Global search"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                size="sm"
                variant={entityType === tab.id ? "default" : "outline"}
                onClick={() => setEntityType(tab.id)}
                className="gap-1.5"
              >
                <Icon className="h-3.5 w-3.5" /> {tab.label}
              </Button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted-foreground tabular-nums">
        {isLoading ? "Searching..." : `${data?.total ?? 0} results`}
      </p>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No matching {entityType} found. Try another keyword.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {entityType === "alumni" &&
            results.map((item) => {
              const name = String(item.name || "Member");
              return (
                <Card key={String(item.id)} className="border-border bg-card">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {getInitials(name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-lg font-medium text-foreground">{name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[item.currentJobTitle, item.currentCompany].filter(Boolean).join(" at ") ||
                            String(item.department || "Member")}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{item.graduationYear ? `Class of ${item.graduationYear}` : String(item.location || "")}</span>
                      {Boolean(item.isMentor) && <Badge variant="secondary">Mentor</Badge>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

          {entityType === "events" &&
            results.map((item) => (
              <Link key={String(item.id)} href={`/events/${item.id}`} className="group">
                <Card className="h-full border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">
                        {EVENT_CATEGORY_LABELS[String(item.category)] || String(item.category)}
                      </Badge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatDate(String(item.date))}
                      </span>
                    </div>
                    <p className="mt-3 font-serif text-lg font-medium text-foreground group-hover:text-primary dark:group-hover:text-gold">
                      {String(item.title)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {String(item.location || "Campus")}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}

          {entityType === "jobs" &&
            results.map((item) => (
              <Link key={String(item.id)} href="/jobs" className="group">
                <Card className="h-full border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <Badge variant="secondary">
                      {JOB_TYPE_LABELS[String(item.jobType)] || String(item.jobType)}
                    </Badge>
                    <p className="mt-3 font-serif text-lg font-medium text-foreground">
                      {String(item.title)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {String(item.company)} · {String(item.location)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}

          {entityType === "campaigns" &&
            results.map((item) => (
              <Link key={String(item.id)} href={`/donations/donate?campaignId=${item.id}`} className="group">
                <Card className="h-full border-border bg-card transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <Badge variant="secondary">{String(item.category)}</Badge>
                    <p className="mt-3 font-serif text-lg font-medium text-foreground">
                      {String(item.title)}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold tabular-nums">
                      {formatCurrency(Number(item.raisedAmount || 0))} raised <ArrowRight className="h-3 w-3" />
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
