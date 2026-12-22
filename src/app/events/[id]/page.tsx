"use client";

import { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useSWR from "swr";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Check, MapPin, Users, Video, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { EVENT_CATEGORY_LABELS, formatCurrency, formatDateTime, getInitials } from "@/lib/format";

interface EventDetail {
  id: number;
  title: string;
  description: string | null;
  category: string;
  location: string | null;
  isVirtual: boolean;
  virtualUrl: string | null;
  date: string;
  endDate: string | null;
  capacity: number | null;
  price: number;
  imageUrl: string | null;
  creator: { id: number; name: string; currentJobTitle: string | null; currentCompany: string | null; graduationYear: number | null };
  attendeeCount: number;
  attendees: Array<{ id: number; name: string; graduationYear: number | null; department: string | null }>;
  userRsvpStatus: string | null;
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { isAuthenticated } = useAuth();
  const [busy, setBusy] = useState(false);

  const { data: event, isLoading, error, mutate } = useSWR<EventDetail>(
    `/api/events/${id}`,
    apiFetcher
  );

  const handleRsvp = async () => {
    if (!event) return;
    if (!isAuthenticated) {
      toast.error("Please sign in to RSVP for this event");
      return;
    }
    const nextStatus = event.userRsvpStatus === "CONFIRMED" ? "DECLINED" : "CONFIRMED";
    setBusy(true);
    try {
      const response = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventId: event.id, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to update RSVP");
        return;
      }
      toast.success(nextStatus === "CONFIRMED" ? "Registration confirmed" : "RSVP canceled");
      await mutate();
    } catch {
      toast.error("Network error updating RSVP");
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="mt-6 h-10 w-2/3" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-foreground">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This event may have been removed or is private.</p>
        <Button asChild className="mt-6">
          <Link href="/events">Back to events</Link>
        </Button>
      </div>
    );
  }

  const isGoing = event.userRsvpStatus === "CONFIRMED";

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Button variant="ghost" size="sm" asChild className="mb-6 gap-1.5 text-muted-foreground">
          <Link href="/events">
            <ArrowLeft className="h-4 w-4" /> All events
          </Link>
        </Button>

        <div className="relative aspect-[21/9] w-full overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src={event.imageUrl || "/images/event-summit.jpg"}
            alt={event.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{EVENT_CATEGORY_LABELS[event.category] || event.category}</Badge>
              {event.isVirtual && <Badge variant="outline">Virtual</Badge>}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              {event.title}
            </h1>

            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
              {event.description || "Join fellow alumni and students for this community gathering."}
            </p>

            <div className="mt-10 border-t border-border pt-6">
              <h2 className="font-serif text-xl font-medium text-foreground">
                Registered attendees ({event.attendeeCount})
              </h2>
              {event.attendees.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {event.attendees.map((person) => (
                    <div key={person.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {getInitials(person.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {[person.department, person.graduationYear ? `’${String(person.graduationYear).slice(-2)}` : null]
                            .filter(Boolean)
                            .join(" ")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">Be the first member to RSVP.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-24">
              <CardContent className="space-y-4 p-6">
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <p className="font-medium text-foreground">{formatDateTime(event.date)}</p>
                      {event.endDate && (
                        <p className="text-xs text-muted-foreground">Ends {formatDateTime(event.endDate)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    {event.isVirtual ? (
                      <Video className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    ) : (
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    )}
                    <div>
                      <p className="font-medium text-foreground">
                        {event.location || (event.isVirtual ? "Online event" : "Campus")}
                      </p>
                      {event.isVirtual && event.virtualUrl && isGoing && (
                        <a
                          href={event.virtualUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-xs text-primary underline dark:text-gold"
                        >
                          Join link <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Users className="h-4 w-4 shrink-0 text-gold" />
                    <p className="tabular-nums text-foreground">
                      {event.attendeeCount} attending
                      {event.capacity ? ` of ${event.capacity}` : ""}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground">Admission</p>
                  <p className="font-serif text-2xl font-medium text-foreground">
                    {event.price > 0 ? formatCurrency(event.price) : "Free"}
                  </p>
                </div>

                <Button
                  className="w-full gap-1.5"
                  variant={isGoing ? "secondary" : "default"}
                  disabled={busy}
                  onClick={handleRsvp}
                >
                  {isGoing ? (
                    <>
                      <Check className="h-4 w-4" /> Registered (click to cancel)
                    </>
                  ) : (
                    "Confirm RSVP"
                  )}
                </Button>

                <div className="border-t border-border pt-4 text-xs text-muted-foreground">
                  Hosted by <span className="font-medium text-foreground">{event.creator.name}</span>
                  {event.creator.graduationYear ? ` · Class of ${event.creator.graduationYear}` : ""}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
