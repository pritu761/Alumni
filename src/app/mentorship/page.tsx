"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { MentorshipList } from "@/components/MentorshipList";

export default function MentorshipPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Guidance"
        title="Mentorship Program"
        description="Learn from experienced graduates across engineering, design, research, finance, and entrepreneurship."
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/alumni/create">Become a mentor</Link>
            </Button>
            <Button asChild className="gap-2">
              <Link href="/mentorship/request">
                <Plus className="h-4 w-4" /> Request mentorship
              </Link>
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Tabs defaultValue="mentors">
          <TabsList className="mb-6">
            <TabsTrigger value="mentors">Available mentors</TabsTrigger>
            <TabsTrigger value="requests">My requests</TabsTrigger>
          </TabsList>
          <TabsContent value="mentors">
            <MentorshipList mode="mentors" />
          </TabsContent>
          <TabsContent value="requests">
            <MentorshipList mode="requests" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
