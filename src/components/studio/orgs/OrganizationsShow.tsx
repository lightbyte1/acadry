"use client";
import EmptyState from "@/components/shared/EmptyState";
import type { SortOrder } from "@/components/shared/ShowListActions";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/studio/orgs";
import { Building2 } from "lucide-react";
import { useMemo } from "react";
import OrganizationCard from "./OrganizationCard";

function OrganizationSkeleton() {
  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="flex min-h-18 min-w-full flex-col p-4" />
      ))}
    </div>
  );
}

export default function OrganizationsShow({
  searchQuery,
  sortOrder,
}: {
  searchQuery: string;
  sortOrder: SortOrder;
}) {
  const { user } = useDashboard();
  const { data: orgs, isLoading } = useUserOrganizations(user.id);

  const filteredOrgs = useMemo(() => {
    if (!orgs) return [];
    let filtered = orgs;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((org) => org.name.toLowerCase().includes(q));
    }
    return [...filtered].sort((a, b) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [orgs, searchQuery, sortOrder]);

  if (isLoading) return <OrganizationSkeleton />;

  if (filteredOrgs.length === 0) {
    if (searchQuery) {
      return (
        <div className="text-muted-foreground w-full py-4 text-start">
          No organizations match your search.
        </div>
      );
    }
    return (
      <EmptyState
        icon={<Building2 />}
        title="Create your first organization"
        description="Get started by creating a new organization to manage your platforms and courses."
        action={{ label: "New Organization", href: "/dashboard/orgs/new" }}
      />
    );
  }

  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {filteredOrgs.map((org) => (
        <OrganizationCard key={org.id} {...org} />
      ))}
    </div>
  );
}
