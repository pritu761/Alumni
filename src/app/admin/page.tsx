import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { RouteGuard } from "@/components/RouteGuard";
import { AdminDashboard } from "@/components/AdminDashboard";

export default function AdminPage() {
  return (
    <RouteGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <PageHeader
          eyebrow="Administration"
          title="Network Console"
          description="Monitor live membership, verify alumni profiles, and oversee events, careers, and giving."
          action={
            <div className="flex gap-2">
              <Button variant="outline" asChild className="gap-1.5">
                <Link href="/donations/create">
                  <Plus className="h-4 w-4" /> Campaign
                </Link>
              </Button>
              <Button asChild className="gap-1.5">
                <Link href="/events/create">
                  <Plus className="h-4 w-4" /> Event
                </Link>
              </Button>
            </div>
          }
        />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <AdminDashboard />
        </div>
      </div>
    </RouteGuard>
  );
}
