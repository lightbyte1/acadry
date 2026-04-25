"use client";
import TenantCard from "@/components/dashboard/tenants/TenantCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrgTenants } from "@/hooks/queries/tenants";
import { Tenant } from "@/types/index.t";

function TenantsSkeleton() {
  return (
    <div className="grid w-full gap-4 max-sm:grid-cols-1 max-md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="min-h-48 min-w-full flex flex-col p-4" />
      ))}
    </div>
  );
}

export default function OrgTenantsShow({ orgId }: { orgId: string }) {
  const { data: tenants, isLoading } = useOrgTenants(orgId);

  if (isLoading) return <TenantsSkeleton />;  

  // If there are no organizations
  if (!tenants || tenants.length === 0) {
    return (
      <div className="text-muted-foreground text-start w-full py-4">
        No platforms found.
      </div>
    );
  }

  return (
    <div className="grid w-full gap-4 max-sm:grid-cols-1 max-md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {tenants.map((tenant: Tenant) => (
        <TenantCard key={tenant.id} {...tenant} />
      ))}
    </div>
  );
}
