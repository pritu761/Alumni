"use client";

import Link from "next/link";
import Image from "next/image";
import useSWR from "swr";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  Briefcase,
  BookOpen,
  HeartHandshake,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { apiFetcher } from "@/lib/fetcher";
import { EVENT_CATEGORY_LABELS, formatCurrency, formatDate } from "@/lib/format";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";

interface StatsResponse {
  stats: {
    alumniCount: number;
    eventCount: number;
    mentorCount: number;
    jobCount: number;
    totalRaised: number;
  };
  upcomingEvents: Array<{
    id: number;
    title: string;
    category: string;
    location: string | null;
    isVirtual: boolean;
    date: string;
    imageUrl: string | null;
    _count: { rsvps: number };
  }>;
}

const pillars = [
  {
    title: "Alumni Directory",
    description: "Find classmates, industry peers, and regional chapters across departments and graduation decades.",
    href: "/alumni",
    cta: "Browse directory",
    icon: Users,
  },
  {
    title: "Events & Reunions",
    description: "RSVP for homecoming galas, leadership summits, local mixers, and virtual office hours.",
    href: "/events",
    cta: "View calendar",
    icon: Calendar,
  },
  {
    title: "Career Board",
    description: "Explore full-time roles, internships, and founding opportunities posted directly by fellow graduates.",
    href: "/jobs",
    cta: "Explore open roles",
    icon: Briefcase,
  },
  {
    title: "Mentorship",
    description: "Connect one-on-one with experienced mentors or offer guidance to students stepping into their careers.",
    href: "/mentorship",
    cta: "Meet mentors",
    icon: BookOpen,
  },
];

const testimonials = [
  {
    quote:
      "My mentor from the Class of 2015 reviewed every draft of our seed deck and introduced us to our first engineering hire.",
    name: "Maya Lin",
    detail: "Computer Science ’27",
  },
  {
    quote:
      "Staying connected here feels effortless—no noise, just thoughtful people willing to take a twenty-minute call when it matters.",
    name: "Marcus Reed",
    detail: "Co-Founder, Helios Robotics ’15",
  },
  {
    quote:
      "Returning for the Homecoming Gala reminded me how far this community reaches across medicine, design, climate, and engineering.",
    name: "Dr. Elena Morales",
    detail: "Bioengineering ’13",
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { data } = useSWR<StatsResponse>("/api/stats", apiFetcher);

  const stats = data?.stats;
  const upcomingEvents = data?.upcomingEvents ?? [];

  return (
    <div className="bg-background">
      {/* Editorial Hero */}
      <section className="relative isolate overflow-hidden border-b border-border bg-primary text-primary-foreground">
        <Image
          src="/images/hero-campus.jpg"
          alt="University courtyard and library at golden hour"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35 dark:opacity-25"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#11192b]/95 via-[#162138]/75 to-[#162138]/55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d9b377]">
              Official Graduate Community
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
              Where every graduating class stays connected to what comes next.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
              Reconnect with classmates, discover career opportunities shared by fellow alumni, mentor emerging scholars, and strengthen the programs that shaped us.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Button
                    size="lg"
                    asChild
                    className="h-11 rounded-md bg-white px-6 text-[#18233a] hover:bg-white/90"
                  >
                    <Link href="/dashboard" className="gap-2">
                      Open dashboard <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="h-11 rounded-md border-white/30 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Link href="/alumni">Browse directory</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    asChild
                    className="h-11 rounded-md bg-white px-6 text-[#18233a] hover:bg-white/90"
                  >
                    <Link href="/auth/register" className="gap-2">
                      Join the network <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="h-11 rounded-md border-white/30 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Link href="/alumni">Explore directory</Link>
                  </Button>
                </>
              )}
            </div>
          </Reveal>

          {/* Live database metrics strip */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            <div>
              <p className="font-serif text-3xl font-medium tabular-nums text-white sm:text-4xl">
                {stats ? stats.alumniCount.toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-white/65">
                Active Members
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-medium tabular-nums text-white sm:text-4xl">
                {stats ? stats.mentorCount.toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-white/65">
                Available Mentors
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-medium tabular-nums text-white sm:text-4xl">
                {stats ? stats.jobCount.toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-white/65">
                Open Opportunities
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-medium tabular-nums text-white sm:text-4xl">
                {stats ? formatCurrency(stats.totalRaised, "USD", stats.totalRaised >= 10000) : "—"}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-white/65">
                Community Giving
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
            Inside the network
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Built for genuine relationships and lasting impact.
          </h2>
        </Reveal>

        <Stagger className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col justify-between bg-card p-7 transition-colors hover:bg-surface"
                >
                  <div>
                    <Icon className="h-5 w-5 text-gold" strokeWidth={1.75} />
                    <h3 className="mt-5 font-serif text-xl font-medium text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                    {item.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Upcoming Events */}
      <section className="border-y border-border bg-surface/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                Calendar
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground">
                Upcoming gatherings
              </h2>
            </div>
            <Button variant="outline" asChild className="w-fit gap-1.5 rounded-md">
              <Link href="/events">
                See all events <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {upcomingEvents.length > 0
              ? upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      <Image
                        src={event.imageUrl || "/images/event-summit.jpg"}
                        alt={event.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary" className="text-[11px] font-medium">
                          {EVENT_CATEGORY_LABELS[event.category] || event.category}
                        </Badge>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {formatDate(event.date)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-medium leading-snug text-foreground group-hover:text-primary dark:group-hover:text-gold">
                        {event.title}
                      </h3>
                      <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {event.isVirtual ? "Virtual event" : event.location || "Campus"}
                        </span>
                        <span className="ml-auto tabular-nums">
                          {event._count.rsvps} going
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              : Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="h-72 animate-pulse rounded-xl border border-border bg-muted/50" />
                ))}
          </div>
        </div>
      </section>

      {/* Giving Feature Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border lg:col-span-7">
            <Image
              src="/images/giving-lab.jpg"
              alt="Students collaborating inside the robotics and innovation laboratory"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              Annual Giving
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              Fund the labs, scholarships, and fellowships ahead.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              Every contribution directly supports first-generation scholars, modern laboratory spaces, and summer public-interest fellowships across campus.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="gap-2 rounded-md bg-primary text-primary-foreground">
                <Link href="/donations">
                  <HeartHandshake className="h-4 w-4" /> Explore campaigns
                </Link>
              </Button>
              <Button variant="outline" asChild className="rounded-md">
                <Link href="/donations/donate">Make a gift</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Voices from the Community */}
      <section className="border-t border-border bg-surface/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
            Perspectives
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground">
            Stories from across the network
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col border-t border-border pt-6">
                <Quote className="h-4 w-4 text-gold" />
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/90">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-5">
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.detail}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
