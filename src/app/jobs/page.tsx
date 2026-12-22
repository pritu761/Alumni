"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { toast } from "sonner";
import {
  Briefcase,
  MapPin,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Plus,
  Search,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { formatRelativeTime, JOB_TYPE_LABELS } from "@/lib/format";

interface JobItem {
  id: number;
  title: string;
  company: string;
  location: string;
  jobType: string;
  salaryRange: string | null;
  description: string;
  requirements: string | null;
  skills: string[];
  featured: boolean;
  createdAt: string;
  postedBy: { id: number; name: string; graduationYear: number | null };
  applicationCount: number;
  hasApplied: boolean;
  isSaved: boolean;
}

const jobTypes = ["ALL", ...Object.keys(JOB_TYPE_LABELS)];

export default function JobsPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("ALL");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (jobType !== "ALL") params.set("jobType", jobType);

  const { data: jobs, isLoading, mutate } = useSWR<JobItem[]>(
    `/api/jobs?${params.toString()}`,
    apiFetcher
  );

  const handleSave = async (jobId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save opportunities");
      return;
    }
    setBusyKey(`save-${jobId}`);
    try {
      const response = await fetch(`/api/jobs/${jobId}/save`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Failed to update saved job");
        return;
      }
      toast.success(data.saved ? "Saved to your list" : "Removed from saved roles");
      await mutate();
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setBusyKey(null);
    }
  };

  const handleApply = async (jobId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to apply for roles");
      return;
    }
    setBusyKey(`apply-${jobId}`);
    try {
      const response = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to submit application");
        return;
      }
      toast.success("Application submitted to the hiring alumni");
      await mutate();
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Careers"
        title="Alumni Job Board"
        description="Full-time positions, fellowships, and internships shared directly by graduates and recruiting partners."
        action={
          <Button asChild className="gap-2 rounded-md">
            <Link href="/jobs/create">
              <Plus className="h-4 w-4" /> Post a role
            </Link>
          </Button>
        }
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, company, location, or skill..."
              className="pl-9 bg-background"
              aria-label="Search jobs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {jobTypes.map((type) => (
              <Button
                key={type}
                size="sm"
                variant={jobType === type ? "default" : "outline"}
                onClick={() => setJobType(type)}
                className="h-8 rounded-full px-3 text-xs"
              >
                {type === "ALL" ? "All roles" : JOB_TYPE_LABELS[type]}
              </Button>
            ))}
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-40 rounded-xl" />
            ))}
          </div>
        ) : jobs && jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map((job) => (
              <Card
                key={job.id}
                className={`transition-shadow hover:shadow-md ${job.featured ? "border-gold/60" : "border-border"}`}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{JOB_TYPE_LABELS[job.jobType] || job.jobType}</Badge>
                        {job.featured && (
                          <Badge className="bg-gold/15 text-foreground border border-gold/40 hover:bg-gold/20">
                            Featured
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          Posted {formatRelativeTime(job.createdAt)} by {job.postedBy.name}
                          {job.postedBy.graduationYear ? ` ’${String(job.postedBy.graduationYear).slice(-2)}` : ""}
                        </span>
                      </div>

                      <h2 className="mt-3 font-serif text-2xl font-medium text-foreground">
                        {job.title}
                      </h2>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground/90">
                          <Briefcase className="h-3.5 w-3.5" /> {job.company}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </span>
                        {job.salaryRange && (
                          <span className="inline-flex items-center gap-1 font-medium text-foreground/85 tabular-nums">
                            <DollarSign className="h-3.5 w-3.5 text-gold" /> {job.salaryRange}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {job.description}
                      </p>

                      {job.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {job.skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-[11px] font-normal">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                      <Button
                        onClick={() => handleApply(job.id)}
                        disabled={job.hasApplied || busyKey === `apply-${job.id}`}
                        variant={job.hasApplied ? "secondary" : "default"}
                        className="gap-1.5"
                      >
                        {job.hasApplied ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" /> Applied
                          </>
                        ) : (
                          "Quick apply"
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSave(job.id)}
                        disabled={busyKey === `save-${job.id}`}
                        className="gap-1.5"
                      >
                        {job.isSaved ? (
                          <>
                            <BookmarkCheck className="h-4 w-4 text-gold" /> Saved
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" /> Save
                          </>
                        )}
                      </Button>
                      <p className="hidden text-center text-[11px] text-muted-foreground tabular-nums sm:block">
                        {job.applicationCount} {job.applicationCount === 1 ? "applicant" : "applicants"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-3 font-serif text-xl text-foreground">No open roles match your search</h3>
            <p className="mt-1 text-sm text-muted-foreground">Try clearing filters or posting a role from your team.</p>
          </div>
        )}
      </div>
    </div>
  );
}
