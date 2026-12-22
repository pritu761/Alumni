import { PageHeader } from "@/components/PageHeader";
import { AdvancedSearch } from "@/components/AdvancedSearch";

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        eyebrow="Discover"
        title="Search the network"
        description="Quickly find alumni, upcoming events, open career roles, and fundraising campaigns."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AdvancedSearch />
      </div>
    </div>
  );
}
