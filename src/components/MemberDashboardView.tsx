"use client";

import Link from "next/link";
import useSWR from "swr";
import {
  Calendar,
  Briefcase,
  BookOpen,
  HeartHandshake,
  ArrowRight,
  UserPen,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { EVENT_CATEGORY_LABELS, formatCurrency, formatDate, formatRelativeTime, JOB_TYPE_LABELS } from "@/lib/format";

interface DashboardData {
  stats: {
    eventsAttending: number;
    mentorshipsSent: number;
    mentorshipsReceived: number;
    totalGiven: number;
    applicationsSubmitted: number;
    savedJobsCount: number;
    jobsPosted: number;
    totalApplicants: number;
    alumniCount: number;
    mentorCount: number;
  };
  rsvps: Array<{
    id: number;
    event: { id: number; title: string; date: string; location: string | null; category: string; isVirtual: boolean };
  }>;
  mentorships: Array<{
    id: number;
    subject: string;
    status: string;
    direction: "incoming" | "outgoing";
    mentor?: { name: string };
    mentee?: { name: string };
  }>;
  donations: Array<{ id: number; amount: number; currency: string; purpose: string; status: string; createdAt: string }>;
  applications: Array<{
    id: number;
    status: string;
    createdAt: string;
    job: { id: number; title: string; company: string; location: string; jobType: string };
  }>;
  savedJobs: Array<{ id: number; title: string; company: string; location: string; jobType: string }>;
  postedJobs: Array<{
    id: number;
    title: string;
    company: string;
    location: string;
    jobType: string;
    applicationCount: number;
    createdAt: string;
  }>;
  upcomingEvents: Array<{ id: number; title: string; date: string; location: string | null; category: string }>;
}

export function MemberDashboardView({ variant }: { variant: "alumni" | "student" | "recruiter" }) {
  const { user } = useAuth();
  const { data, isLoading } = useSWR<DashboardData>("/api/dashboard", apiFetcher);

  const eyebrow =
    variant === "student" ? "Student Portal" : variant === "recruiter" ? "Recruiting Portal" : "Member Home";
  const subtitle =
    variant === "student"
      ? "Track your event RSVPs, job applications, saved roles, and mentor conversations."
      : variant === "recruiter"
        ? "Manage roles you have shared with the alumni community and track applicant interest."
        : "Your events, mentorships, giving history, and quick actions in one calm place.";

  const kpis =
    variant === "recruiter"
      ? [
          { label: "Roles posted", value: data?.stats.jobsPosted ?? 0, icon: Briefcase },
          { label: "Total applicants", value: data?.stats.totalApplicants ?? 0, icon: BookOpen },
          { label: "Community size", value: data?.stats.alumniCount ?? 0, icon: Calendar },
          { label: "Active mentors", value: data?.stats.mentorCount ?? 0, icon: HeartHandshake },
        ]
      : variant === "student"
        ? [
            { label: "Applications sent", value: data?.stats.applicationsSubmitted ?? 0, icon: Briefcase },
            { label: "Saved roles", value: data?.stats.savedJobsCount ?? 0, icon: Briefcase },
            { label: "Events attending", value: data?.stats.eventsAttending ?? 0, icon: Calendar },
            { label: "Mentorship requests", value: data?.stats.mentorshipsSent ?? 0, icon: BookOpen },
          ]
        : [
            { label: "Events attending", value: data?.stats.eventsAttending ?? 0, icon: Calendar },
            {
              label: "Mentorships",
              value: (data?.stats.mentorshipsReceived ?? 0) + (data?.stats.mentorshipsSent ?? 0),
              icon: BookOpen,
            },
            { label: "Total given", value: formatCurrency(data?.stats.totalGiven ?? 0), icon: HeartHandshake },
            { label: "Applications", value: data?.stats.applicationsSubmitted ?? 0, icon: Briefcase },
          ];

  return (
    <RouteGuard>
      <div className="min-h-screen bg-background">
        <PageHeader
          eyebrow={eyebrow}
          title={user ? `Welcome back, ${user.name.split(" ")[0]}` : "Dashboard"}
          description={subtitle}
          action={
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" asChild className="gap-1.5">
                <Link href="/alumni/create">
                  <UserPen className="h-4 w-4" /> Edit profile
                </Link>
              </Button>
              {variant === "recruiter" ? (
                <Button asChild className="gap-1.5">
                  <Link href="/jobs/create">
                    <Plus className="h-4 w-4" /> Post a role
                  </Link>
                </Button>
              ) : (
                <Button asChild className="gap-1.5">
                  <Link href="/events">
                    <Calendar className="h-4 w-4" /> Browse events
                  </Link>
                </Button>
              )}
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="rounded-lg border border-border bg-background px-5 py-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {kpi.label}
                    </p>
                    <Icon className="h-4 w-4 text-gold" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-medium tabular-nums text-foreground">
                    {isLoading ? "—" : kpi.value}
                  </p>
                </div>
              );
            })}
          </div>
        </PageHeader>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {variant === "recruiter" ? (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-serif text-xl font-medium">Your posted roles</CardTitle>
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/jobs/create">New role</Link>
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data?.postedJobs.length ? (
                      data.postedJobs.map((job) => (
                        <div key={job.id} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{job.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {job.company} · {JOB_TYPE_LABELS[job.jobType] || job.jobType} · {formatRelativeTime(job.createdAt)}
                            </p>
                          </div>
                          <Badge variant="secondary" className="tabular-nums">
                            {job.applicationCount} applicants
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">You haven’t posted any roles yet.</p>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-serif text-xl font-medium">Your upcoming RSVPs</CardTitle>
                    <Button size="sm" variant="ghost" asChild className="gap-1">
                      <Link href="/events">
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data?.rsvps.length ? (
                      data.rsvps.map((rsvp) => (
                        <Link
                          key={rsvp.id}
                          href={`/events/${rsvp.event.id}`}
                          className="flex items-center justify-between rounded-lg border border-border p-3.5 transition-colors hover:bg-surface"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{rsvp.event.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(rsvp.event.date)} · {rsvp.event.location || "Campus"}
                            </p>
                          </div>
                          <Badge variant="outline">
                            {EVENT_CATEGORY_LABELS[rsvp.event.category] || rsvp.event.category}
                          </Badge>
                        </Link>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No RSVPs yet. Browse upcoming gatherings to join in.</p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif text-xl font-medium">
                    {variant === "student" ? "Job applications" : "Mentorship activity"}
                  </CardTitle>
                  <Button size="sm" variant="ghost" asChild className="gap-1">
                    <Link href={variant === "student" ? "/jobs" : "/mentorship"}>
                      View all <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {variant === "student" ? (
                    data?.applications.length ? (
                      data.applications.map((app) => (
                        <div key={app.id} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{app.job.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {app.job.company} · Applied {formatRelativeTime(app.createdAt)}
                            </p>
                          </div>
                          <Badge variant="secondary">{app.status}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No applications submitted yet.</p>
                    )
                  ) : data?.mentorships.length ? (
                    data.mentorships.map((m) => (
                      <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{m.subject}</p>
                          <p className="text-xs text-muted-foreground">
                            {m.direction === "incoming"
                              ? `From ${m.mentee?.name || "Member"}`
                              : `With ${m.mentor?.name || "Mentor"}`}
                          </p>
                        </div>
                        <Badge variant="secondary">{m.status}</Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No mentorship conversations yet.</p>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif text-xl font-medium">
                    {variant === "alumni" ? "Your recent giving" : "Upcoming community events"}
                  </CardTitle>
                  <Button size="sm" variant="ghost" asChild className="gap-1">
                    <Link href={variant === "alumni" ? "/donations" : "/events"}>
                      View all <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {variant === "alumni" ? (
                    data?.donations.length ? (
                      <div className="divide-y divide-border">
                        {data.donations.map((d) => (
                          <div key={d.id} className="flex items-center justify-between py-3 text-sm">
                            <div>
                              <p className="font-medium text-foreground">{d.purpose}</p>
                              <p className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</p>
                            </div>
                            <span className="font-serif text-lg tabular-nums text-foreground">
                              {formatCurrency(d.amount, d.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No gifts recorded yet. Explore active campaigns to support students and labs.</p>
                    )
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {data?.upcomingEvents.map((event) => (
                        <Link
                          key={event.id}
                          href={`/events/${event.id}`}
                          className="rounded-lg border border-border p-3.5 transition-colors hover:bg-surface"
                        >
                          <p className="text-[11px] font-medium text-gold tabular-nums">{formatDate(event.date)}</p>
                          <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground">{event.title}</p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{event.location || "Campus"}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </RouteGuard>
  );
}
