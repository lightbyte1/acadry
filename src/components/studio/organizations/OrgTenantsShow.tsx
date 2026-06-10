"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import TenantCard from "@/components/studio/organizations/TenantCard";
import { useOrgTenants } from "@/hooks/queries/tenants";
import { Link } from "@/i18n/navigation";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Tenant } from "@/types/index.t";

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
  orgId,
  showCreateButton = false,
}: {
  orgId: string;
  showCreateButton?: boolean;
}) {
  const { data: tenants, isLoading } = useOrgTenants(orgId);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const filteredTenants = useMemo(() => {
    if (!tenants) return [];
    let filtered = tenants;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t: Tenant) =>
          t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
      );
    }
    return filtered.sort((a: Tenant, b: Tenant) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [tenants, searchQuery, sortOrder]);

  if (isLoading) return <TenantsSkeleton />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex w-full flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-sm:min-w-full">
          <Search className="text-muted-foreground absolute top-1/2 left-2 my-auto size-5 -translate-y-1/2" />
          <Input
            className="min-w-full pl-8"
            placeholder="Search for platforms"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex w-full flex-1 flex-row-reverse items-center justify-between gap-2 sm:flex-row sm:justify-end">
          <div className="flex items-center gap-2">
            <Button
              size="icon-sm"
              variant={sortOrder === "asc" ? "secondary" : "ghost"}
              aria-label="Sort ascending"
              title="Sort ascending"
              onClick={() => setSortOrder("asc")}
            >
              <ArrowDownAZ />
            </Button>
            <Button
              size="icon-sm"
              variant={sortOrder === "desc" ? "secondary" : "ghost"}
              aria-label="Sort descending"
              title="Sort descending"
              onClick={() => setSortOrder("desc")}
            >
              <ArrowUpZA />
            </Button>
          </div>

          {showCreateButton && (
            <Button size="sm" className="relative max-[320px]:hidden">
              <Link
                href={`/dashboard/orgs/${orgId}/platforms/new`}
                className="absolute inset-0"
              />
              <Plus />
              Create Platform
            </Button>
          )}
          {showCreateButton && (
            <Button size="icon" className="hidden max-[320px]:flex">
              <Plus />
            </Button>
          )}
        </div>
      </div>

      {!filteredTenants || filteredTenants.length === 0 ? (
        <div className="text-muted-foreground w-full py-4 text-start">
          {searchQuery
            ? "No platforms match your search."
            : "No platforms found."}
        </div>
      ) : (
        <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {filteredTenants.map((tenant: Tenant) => (
            <TenantCard key={tenant.id} {...tenant} />
          ))}
        </div>
      )}
    </div>
  );
}
