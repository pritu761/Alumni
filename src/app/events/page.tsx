"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { EventList } from "@/components/EventList";
import { EVENT_CATEGORY_LABELS } from "@/lib/format";

const categories = ["ALL", ...Object.keys(EVENT_CATEGORY_LABELS)];

export default function EventsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Gatherings"
        title="Events & Reunions"
        description="Connect in person or online at reunions, workshops, leadership summits, and regional alumni mixers."
        action={
          <Button asChild className="gap-2 rounded-md">
            <Link href="/events/create">
              <Plus className="h-4 w-4" /> Host an event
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
              placeholder="Search events by title or location..."
              className="pl-9 bg-background"
              aria-label="Search events"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={category === cat ? "default" : "outline"}
                onClick={() => setCategory(cat)}
                className="h-8 rounded-full px-3 text-xs"
              >
                {cat === "ALL" ? "All" : EVENT_CATEGORY_LABELS[cat]}
              </Button>
            ))}
          </div>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="all">All Events</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming">
            <EventList upcoming category={category} search={search} />
          </TabsContent>
          <TabsContent value="all">
            <EventList upcoming={false} category={category} search={search} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
