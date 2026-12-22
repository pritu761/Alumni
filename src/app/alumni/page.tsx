"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  UserPlus,
  BookOpen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { apiFetcher } from "@/lib/fetcher";
import { ACCOUNT_TYPE_LABELS, getInitials } from "@/lib/format";

interface AlumniMember {
  id: number;
  name: string;
  accountType: string;
  graduationYear: number | null;
  department: string | null;
  currentJobTitle: string | null;
  currentCompany: string | null;
  location: string | null;
  bio: string | null;
  skills: string[];
  isMentor: boolean;
  isVerified: boolean;
}

interface AlumniResponse {
  alumni: AlumniMember[];
  total: number;
  page: number;
  totalPages: number;
  filters: { departments: string[]; graduationYears: number[] };
}

export default function AlumniDirectoryPage() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [year, setYear] = useState("all");
  const [mentorsOnly, setMentorsOnly] = useState(false);

  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (department !== "all") params.set("department", department);
  if (year !== "all") params.set("graduationYear", year);
  if (mentorsOnly) params.set("mentors", "true");

  const { data, isLoading, error } = useSWR<AlumniResponse>(
    `/api/alumni?${params.toString()}`,
    apiFetcher
  );

  const hasFilters = search || department !== "all" || year !== "all" || mentorsOnly;

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Directory"
        title="Alumni & Community"
        description="Browse graduates, faculty, students, and hiring partners across industries and class years."
        action={
          <Button asChild className="gap-2 rounded-md">
            <Link href="/alumni/create">
              <UserPlus className="h-4 w-4" /> Update my profile
            </Link>
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, role, or skill..."
              className="pl-9 bg-background"
              aria-label="Search alumni"
            />
          </div>

          <div className="lg:col-span-3">
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="bg-background" aria-label="Filter by department">
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All departments</SelectItem>
                {data?.filters.departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="bg-background" aria-label="Filter by class year">
                <SelectValue placeholder="Class year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All years</SelectItem>
                {data?.filters.graduationYears.map((yr) => (
                  <SelectItem key={yr} value={String(yr)}>
                    Class of {yr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 lg:col-span-2">
            <Button
              type="button"
              variant={mentorsOnly ? "default" : "outline"}
              onClick={() => setMentorsOnly((v) => !v)}
              className="flex-1 gap-1.5"
            >
              <BookOpen className="h-3.5 w-3.5" /> Mentors
            </Button>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearch("");
                  setDepartment("all");
                  setYear("all");
                  setMentorsOnly(false);
                }}
                aria-label="Clear filters"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
          <span className="tabular-nums">
            {isLoading ? "Loading directory..." : `${data?.total ?? 0} members`}
          </span>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
            Unable to load the directory right now. Please try again.
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : data && data.alumni.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.alumni.map((person) => (
              <Card
                key={person.id}
                className="flex flex-col border-border bg-card transition-shadow hover:shadow-md"
              >
                <CardContent className="flex flex-1 flex-col p-6">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {getInitials(person.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h2 className="truncate font-serif text-lg font-medium text-foreground">
                          {person.name}
                        </h2>
                        {person.isVerified && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-gold"
                            aria-label="Verified member"
                          />
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {ACCOUNT_TYPE_LABELS[person.accountType] || person.accountType}
                        {person.graduationYear ? ` · Class of ${person.graduationYear}` : ""}
                      </p>
                    </div>
                    {person.isMentor && (
                      <Badge variant="secondary" className="shrink-0 text-[11px]">
                        Mentor
                      </Badge>
                    )}
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                    {(person.currentJobTitle || person.currentCompany) && (
                      <p className="flex items-center gap-2 text-foreground/90">
                        <Briefcase className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">
                          {[person.currentJobTitle, person.currentCompany].filter(Boolean).join(" at ")}
                        </span>
                      </p>
                    )}
                    {person.department && (
                      <p className="flex items-center gap-2">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{person.department}</span>
                      </p>
                    )}
                    {person.location && (
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{person.location}</span>
                      </p>
                    )}
                  </div>

                  {person.bio && (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {person.bio}
                    </p>
                  )}

                  {person.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {person.skills.slice(0, 3).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-[11px] font-normal">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {person.isMentor && (
                    <div className="mt-auto pt-5">
                      <Button variant="outline" size="sm" asChild className="w-full">
                        <Link href={`/mentorship/request?mentorId=${person.id}`}>
                          Request mentorship
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <p className="font-serif text-lg text-foreground">No matching members found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try broadening your search or clearing the active filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
