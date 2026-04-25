"use client";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/orgs";
import { Fragment } from "react";
import OrganizationCard from "./OrganizationCard";

function OrganizationSkeleton() {
  return (
    <div className="grid w-full gap-4 max-sm:grid-cols-1 max-md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="min-h-18 min-w-full flex flex-col p-4" />
      ))}
    </div>
  );
}

export default function OrganizationsShow() {
  const { user } = useDashboard();
  const { data: orgs, isLoading } = useUserOrganizations(user.id);

  if (isLoading) return <OrganizationSkeleton />;

  // If there are no organizations
  if (!orgs || orgs.length === 0) {
    return (
      <div className="text-muted-foreground text-start w-full py-4">
        No organizations found.
      </div>
    );
  }

  return (
    <div className="grid w-full gap-4 max-sm:grid-cols-1 max-md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {orgs.map((org) => (
        <Fragment key={org.id}>
          <OrganizationCard key={org.id} {...org} />
        </Fragment>
      ))}
    </div>
  );
}
