"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";

function CreateCampaignForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Scholarships",
    goalAmount: "50000",
    description: "",
    imageUrl: "/images/giving-lab.jpg",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          goalAmount: Number.parseFloat(form.goalAmount),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to launch campaign");
        return;
      }
      toast.success("Campaign launched");
      router.push("/donations");
    } catch {
      toast.error("Unable to reach server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Advancement"
        title="Launch a campaign"
        description="Rally fellow alumni around a scholarship, department initiative, or student fellowship."
        action={
          <Button variant="outline" asChild className="gap-2">
            <Link href="/donations">
              <ArrowLeft className="h-4 w-4" /> Back to campaigns
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl font-medium">Campaign details</CardTitle>
            <CardDescription>Saved directly to the database and visible on the Giving page.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Campaign title</Label>
                <Input
                  id="title"
                  required
                  placeholder="e.g. Clean Energy Student Grants"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Scholarships">Scholarships</SelectItem>
                      <SelectItem value="Facilities">Facilities</SelectItem>
                      <SelectItem value="Fellowships">Fellowships</SelectItem>
                      <SelectItem value="Research">Research</SelectItem>
                      <SelectItem value="Student Life">Student Life</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="goalAmount">Goal amount (USD)</Label>
                  <Input
                    id="goalAmount"
                    type="number"
                    min={100}
                    required
                    value={form.goalAmount}
                    onChange={(e) => setForm({ ...form, goalAmount: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="imageUrl">Cover image</Label>
                <Select value={form.imageUrl} onValueChange={(v) => setForm({ ...form, imageUrl: v })}>
                  <SelectTrigger id="imageUrl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="/images/giving-lab.jpg">Innovation Laboratory</SelectItem>
                    <SelectItem value="/images/hero-campus.jpg">Campus Courtyard</SelectItem>
                    <SelectItem value="/images/event-workshop.jpg">Library Collaboration</SelectItem>
                    <SelectItem value="/images/event-gala.jpg">Great Hall</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  required
                  rows={5}
                  placeholder="Describe the impact and how funds will be allocated..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" asChild>
                  <Link href="/donations">Cancel</Link>
                </Button>
                <Button type="submit" disabled={submitting} className="gap-2">
                  <Target className="h-4 w-4" />
                  {submitting ? "Launching..." : "Launch campaign"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DonationsCreatePage() {
  return (
    <RouteGuard>
      <CreateCampaignForm />
    </RouteGuard>
  );
}
