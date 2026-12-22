"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import { toast } from "sonner";
import { ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { apiFetcher } from "@/lib/fetcher";

interface MentorOption {
  id: number;
  name: string;
  currentJobTitle: string | null;
  currentCompany: string | null;
}

function MentorshipRequestInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data } = useSWR<{ mentors: MentorOption[] }>("/api/mentorship?view=mentors", apiFetcher);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    mentorId: "",
    subject: "",
    area: "Career Guidance",
    timeline: "3 months",
    goals: "",
    message: "",
  });

  useEffect(() => {
    const preselected = searchParams.get("mentorId");
    if (preselected) {
      setForm((prev) => ({ ...prev, mentorId: preselected }));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mentorId) {
      toast.error("Please select a mentor");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/mentorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mentorId: Number.parseInt(form.mentorId, 10),
          subject: form.subject,
          area: form.area,
          timeline: form.timeline,
          goals: form.goals,
          message: form.message,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.error || "Unable to send request");
        return;
      }
      toast.success("Mentorship request sent");
      router.push("/mentorship");
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Mentorship"
        title="Request an introduction"
        description="Write a thoughtful note introducing yourself and sharing what you hope to learn."
        action={
          <Button variant="outline" asChild className="gap-2">
            <Link href="/mentorship">
              <ArrowLeft className="h-4 w-4" /> Back to mentors
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl font-medium">Your request</CardTitle>
            <CardDescription>Select a mentor from the live community roster below.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="mentorId">Mentor</Label>
                <Select value={form.mentorId} onValueChange={(v) => setForm({ ...form, mentorId: v })}>
                  <SelectTrigger id="mentorId">
                    <SelectValue placeholder="Choose a mentor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {data?.mentors.map((mentor) => (
                      <SelectItem key={mentor.id} value={String(mentor.id)}>
                        {mentor.name}
                        {mentor.currentCompany ? ` — ${mentor.currentCompany}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  required
                  placeholder="e.g. Transitioning into product design"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="area">Focus area</Label>
                  <Select value={form.area} onValueChange={(v) => setForm({ ...form, area: v })}>
                    <SelectTrigger id="area">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Career Guidance">Career Guidance</SelectItem>
                      <SelectItem value="Software Engineering">Software Engineering</SelectItem>
                      <SelectItem value="Product & Design">Product & Design</SelectItem>
                      <SelectItem value="Hardware & Startups">Hardware & Startups</SelectItem>
                      <SelectItem value="Graduate School & Research">Graduate School & Research</SelectItem>
                      <SelectItem value="Finance & Investing">Finance & Investing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="timeline">Preferred cadence</Label>
                  <Select value={form.timeline} onValueChange={(v) => setForm({ ...form, timeline: v })}>
                    <SelectTrigger id="timeline">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Single conversation">Single conversation</SelectItem>
                      <SelectItem value="3 months">3 months</SelectItem>
                      <SelectItem value="One semester">One semester</SelectItem>
                      <SelectItem value="Ongoing">Ongoing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="goals">Goals (optional)</Label>
                <Input
                  id="goals"
                  placeholder="What would make this mentorship helpful?"
                  value={form.goals}
                  onChange={(e) => setForm({ ...form, goals: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  required
                  rows={5}
                  placeholder="Introduce your background, current projects, and specific questions..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" asChild>
                  <Link href="/mentorship">Cancel</Link>
                </Button>
                <Button type="submit" disabled={submitting} className="gap-2">
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending..." : "Send request"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function MentorshipRequestPage() {
  return (
    <RouteGuard>
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <MentorshipRequestInner />
      </Suspense>
    </RouteGuard>
  );
}
