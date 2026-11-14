"use client";
import EmptyState from "@/components/shared/EmptyState";
import type { SortOrder } from "@/components/shared/ShowListActions";
import TenantCard from "@/components/studio/orgs/TenantCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { useOrgTenants } from "@/hooks/queries/studio/tenants";
import type { Tenant } from "@/types/index.t";
import { Globe } from "lucide-react";
import { useMemo } from "react";

function TenantsSkeleton() {
  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="flex min-h-48 min-w-full flex-col p-4" />
      ))}
    </div>
  );
}

export default function OrgTenantsShow({
  searchQuery,
  sortOrder,
}: {
  searchQuery: string;
  sortOrder: SortOrder;
}) {
  const { org } = useOrg();
  const { data: tenants, isLoading } = useOrgTenants(org.id);

  const filteredTenants = useMemo(() => {
    if (!tenants) return [];
    let filtered = tenants;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t: Tenant) =>
          t.name.toLowerCase().includes(q) ||
          t.subdomain.toLowerCase().includes(q)
      );
    }
    return [...filtered].sort((a: Tenant, b: Tenant) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [tenants, searchQuery, sortOrder]);

  if (isLoading) return <TenantsSkeleton />;

  if (!filteredTenants || filteredTenants.length === 0) {
    if (searchQuery) {
      return (
        <div className="text-muted-foreground w-full py-4 text-start">
          No platforms match your search.
        </div>
      );
    }
    return (
      <EmptyState
        icon={<Globe />}
        title="Create your first platform"
        description="Get started by creating your first learning platform for your organization."
        action={{
          label: "Create Platform",
          href: `/dashboard/platforms/new?orgId=${org.id}`,
        }}
      />
    );
  }

  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {filteredTenants.map((tenant: Tenant) => (
        <TenantCard key={tenant.id} {...tenant} />
      ))}
    </div>
  );
}
