"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useSWR from "swr";
import { toast } from "sonner";
import { Calendar, MapPin, Users, Video, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { EVENT_CATEGORY_LABELS, formatCurrency, formatDateTime } from "@/lib/format";

export interface EventSummary {
  id: number;
  title: string;
  description: string | null;
  category: string;
  location: string | null;
  isVirtual: boolean;
  date: string;
  capacity: number | null;
  price: number;
  imageUrl: string | null;
  attendeeCount: number;
  userRsvpStatus: string | null;
  creator: { id: number; name: string };
}

export function EventList({
  upcoming = true,
  category = "ALL",
  search = "",
}: {
  upcoming?: boolean;
  category?: string;
  search?: string;
}) {
  const { isAuthenticated } = useAuth();
  const [busyId, setBusyId] = useState<number | null>(null);

  const params = new URLSearchParams();
  if (upcoming) params.set("upcoming", "true");
  if (category !== "ALL") params.set("category", category);
  if (search.trim()) params.set("search", search.trim());

  const { data: events, isLoading, mutate } = useSWR<EventSummary[]>(
    `/api/events?${params.toString()}`,
    apiFetcher
  );

  const handleRsvp = async (eventId: number, currentStatus: string | null) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to RSVP for events");
      return;
    }

    const nextStatus = currentStatus === "CONFIRMED" ? "DECLINED" : "CONFIRMED";
    setBusyId(eventId);
    try {
      const response = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ eventId, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Unable to update RSVP");
        return;
      }
      toast.success(nextStatus === "CONFIRMED" ? "You're registered for this event" : "RSVP canceled");
      await mutate();
    } catch {
      toast.error("Network error updating RSVP");
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-96 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <Calendar className="mx-auto h-8 w-8 text-muted-foreground" />
        <h3 className="mt-3 font-serif text-xl text-foreground">No events found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try a different filter or host a gathering for your chapter.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const isGoing = event.userRsvpStatus === "CONFIRMED";
        const isFull = Boolean(event.capacity && event.attendeeCount >= event.capacity && !isGoing);

        return (
          <Card
            key={event.id}
            className="group flex flex-col overflow-hidden border-border bg-card transition-shadow hover:shadow-md"
          >
            <Link href={`/events/${event.id}`} className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
              <Image
                src={event.imageUrl || "/images/event-summit.jpg"}
                alt={event.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute left-3 top-3 flex gap-1.5">
                <Badge className="bg-background/90 text-foreground backdrop-blur-sm hover:bg-background/95">
                  {EVENT_CATEGORY_LABELS[event.category] || event.category}
                </Badge>
                {event.price > 0 && (
                  <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-sm">
                    {formatCurrency(event.price)}
                  </Badge>
                )}
              </div>
            </Link>

            <CardContent className="flex flex-1 flex-col p-5">
              <p className="text-xs font-medium text-gold tabular-nums">
                {formatDateTime(event.date)}
              </p>
              <Link href={`/events/${event.id}`}>
                <h2 className="mt-2 font-serif text-xl font-medium leading-snug text-foreground hover:text-primary dark:hover:text-gold">
                  {event.title}
                </h2>
              </Link>
              {event.description && (
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {event.description}
                </p>
              )}

              <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  {event.isVirtual ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                  <span className="truncate">{event.location || (event.isVirtual ? "Online" : "Campus")}</span>
                </p>
                <p className="flex items-center gap-1.5 tabular-nums">
                  <Users className="h-3.5 w-3.5" />
                  <span>
                    {event.attendeeCount} attending
                    {event.capacity ? ` · ${event.capacity} capacity` : ""}
                  </span>
                </p>
              </div>

              <div className="mt-auto flex items-center gap-2 pt-5">
                <Button
                  size="sm"
                  variant={isGoing ? "secondary" : "default"}
                  disabled={busyId === event.id || isFull}
                  onClick={() => handleRsvp(event.id, event.userRsvpStatus)}
                  className="flex-1 gap-1.5"
                >
                  {isGoing ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Going
                    </>
                  ) : isFull ? (
                    "At capacity"
                  ) : (
                    "RSVP"
                  )}
                </Button>
                <Button size="sm" variant="outline" asChild className="gap-1">
                  <Link href={`/events/${event.id}`}>
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
