"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { EVENT_CATEGORY_LABELS } from "@/lib/format";

function CreateEventForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "NETWORKING",
    location: "",
    isVirtual: false,
    virtualUrl: "",
    date: "",
    endDate: "",
    capacity: "",
    price: "0",
    imageUrl: "/images/event-summit.jpg",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          category: form.category,
          location: form.location,
          isVirtual: form.isVirtual,
          virtualUrl: form.virtualUrl,
          date: form.date,
          endDate: form.endDate || null,
          capacity: form.capacity ? Number.parseInt(form.capacity, 10) : null,
          price: form.price ? Number.parseFloat(form.price) : 0,
          imageUrl: form.imageUrl,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to create event");
        return;
      }
      toast.success("Event published");
      router.push(`/events/${data.id}`);
    } catch {
      toast.error("Network error creating event");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Host"
        title="Publish a community event"
        description="Invite graduates, students, and partners to a reunion, talk, mixer, or online office hours."
        action={
          <Button variant="outline" asChild className="gap-2">
            <Link href="/events">
              <ArrowLeft className="h-4 w-4" /> Back to events
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl font-medium">Event details</CardTitle>
            <CardDescription>All published events appear publicly on the calendar.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Event title</Label>
                <Input
                  id="title"
                  required
                  placeholder="e.g. Regional Alumni Coffee Meetup"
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
                      {Object.entries(EVENT_CATEGORY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="imageUrl">Cover image</Label>
                  <Select value={form.imageUrl} onValueChange={(v) => setForm({ ...form, imageUrl: v })}>
                    <SelectTrigger id="imageUrl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="/images/event-summit.jpg">Auditorium Summit</SelectItem>
                      <SelectItem value="/images/event-gala.jpg">Evening Gala Hall</SelectItem>
                      <SelectItem value="/images/event-workshop.jpg">Library Workshop</SelectItem>
                      <SelectItem value="/images/hero-campus.jpg">Campus Courtyard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Share the agenda, speakers, and what attendees should expect..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="date">Starts at</Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endDate">Ends at (optional)</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="isVirtual"
                  checked={form.isVirtual}
                  onCheckedChange={(c) => setForm({ ...form, isVirtual: c === true })}
                />
                <Label htmlFor="isVirtual" className="cursor-pointer">
                  This is a virtual / online event
                </Label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="location">{form.isVirtual ? "Platform / Label" : "Venue / Address"}</Label>
                  <Input
                    id="location"
                    placeholder={form.isVirtual ? "Zoom / Google Meet" : "Great Hall, Main Campus"}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                {form.isVirtual && (
                  <div className="space-y-1.5">
                    <Label htmlFor="virtualUrl">Meeting link</Label>
                    <Input
                      id="virtualUrl"
                      type="url"
                      placeholder="https://..."
                      value={form.virtualUrl}
                      onChange={(e) => setForm({ ...form, virtualUrl: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="capacity">Capacity (optional)</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min={1}
                    placeholder="e.g. 120"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="price">Ticket price (USD)</Label>
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" asChild>
                  <Link href="/events">Cancel</Link>
                </Button>
                <Button type="submit" disabled={submitting} className="gap-2">
                  <CalendarPlus className="h-4 w-4" />
                  {submitting ? "Publishing..." : "Publish event"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function EventsCreatePage() {
  return (
    <RouteGuard>
      <CreateEventForm />
    </RouteGuard>
  );
}
