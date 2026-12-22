"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { toast } from "sonner";
import { Check, X, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { formatRelativeTime, getInitials } from "@/lib/format";

interface MentorProfile {
  id: number;
  name: string;
  graduationYear: number | null;
  department: string | null;
  currentJobTitle: string | null;
  currentCompany: string | null;
  location: string | null;
  bio: string | null;
  skills: string[];
  isVerified: boolean;
}

interface MentorshipRequestItem {
  id: number;
  subject: string;
  message: string;
  area: string | null;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED";
  responseNote: string | null;
  createdAt: string;
  mentor: { id: number; name: string; currentJobTitle: string | null; currentCompany: string | null };
  mentee: { id: number; name: string; graduationYear: number | null; department: string | null };
}

export function MentorshipList({ mode }: { mode: "mentors" | "requests" }) {
  const { user, isAuthenticated } = useAuth();
  const [busyId, setBusyId] = useState<number | null>(null);

  const mentorsRes = useSWR<{ mentors: MentorProfile[] }>(
    mode === "mentors" ? "/api/mentorship?view=mentors" : null,
    apiFetcher
  );

  const requestsRes = useSWR<{ requests: MentorshipRequestItem[] }>(
    mode === "requests" && isAuthenticated ? "/api/mentorship" : null,
    apiFetcher
  );

  const updateStatus = async (id: number, status: "ACCEPTED" | "DECLINED" | "COMPLETED") => {
    setBusyId(id);
    try {
      const response = await fetch(`/api/mentorship/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to update request");
        return;
      }
      toast.success(`Request marked as ${status.toLowerCase()}`);
      await requestsRes.mutate();
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setBusyId(null);
    }
  };

  if (mode === "mentors") {
    if (mentorsRes.isLoading) {
      return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 rounded-xl" />
          ))}
        </div>
      );
    }
    const mentors = mentorsRes.data?.mentors ?? [];
    if (mentors.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No mentors are listed yet. Opt in from your profile to be the first.
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {mentors.map((mentor) => (
          <Card key={mentor.id} className="flex flex-col border-border bg-card">
            <CardContent className="flex flex-1 flex-col p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {getInitials(mentor.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-serif text-lg font-medium text-foreground">
                      {mentor.name}
                    </h3>
                    {mentor.isVerified && <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" />}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {[mentor.currentJobTitle, mentor.currentCompany].filter(Boolean).join(" at ")}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {[mentor.department, mentor.graduationYear ? `Class of ${mentor.graduationYear}` : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              {mentor.bio && (
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {mentor.bio}
                </p>
              )}
              {mentor.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {mentor.skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="outline" className="text-[11px] font-normal">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
              <div className="mt-auto pt-5">
                <Button asChild size="sm" className="w-full gap-1.5">
                  <Link href={`/mentorship/request?mentorId=${mentor.id}`}>
                    Request guidance <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <p className="font-serif text-xl text-foreground">Sign in to view your mentorship requests</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Track active introductions, reply to mentees, and manage upcoming conversations.
        </p>
        <Button asChild className="mt-5">
          <Link href="/auth/login?redirect=/mentorship">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (requestsRes.isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-36 rounded-xl" />
        ))}
      </div>
    );
  }

  const requests = requestsRes.data?.requests ?? [];
  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <p className="font-serif text-lg text-foreground">No mentorship requests yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Browse available mentors to start your first conversation.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((req) => {
        const isMentorSide = user?.id === req.mentor.id || user?.role === "ADMIN";
        return (
          <Card key={req.id} className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        req.status === "ACCEPTED" || req.status === "COMPLETED"
                          ? "default"
                          : req.status === "DECLINED"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {req.status}
                    </Badge>
                    {req.area && <Badge variant="outline">{req.area}</Badge>}
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" /> {formatRelativeTime(req.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-serif text-xl font-medium text-foreground">{req.subject}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    From <span className="font-medium text-foreground">{req.mentee.name}</span> to{" "}
                    <span className="font-medium text-foreground">{req.mentor.name}</span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{req.message}</p>
                  {req.responseNote && (
                    <div className="mt-3 rounded-md border border-border bg-surface/70 px-3.5 py-2.5 text-xs text-foreground/90">
                      <span className="font-medium">Reply:</span> {req.responseNote}
                    </div>
                  )}
                </div>

                {isMentorSide && req.status === "PENDING" && (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      disabled={busyId === req.id}
                      onClick={() => updateStatus(req.id, "ACCEPTED")}
                      className="gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === req.id}
                      onClick={() => updateStatus(req.id, "DECLINED")}
                      className="gap-1.5"
                    >
                      <X className="h-3.5 w-3.5" /> Decline
                    </Button>
                  </div>
                )}
                {isMentorSide && req.status === "ACCEPTED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === req.id}
                    onClick={() => updateStatus(req.id, "COMPLETED")}
                  >
                    Mark completed
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
