"use client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useUserOrganizations } from "@/hooks/queries/orgs";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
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

export default function OrganizationsShow() {
  const { user } = useDashboard();
  const { data: orgs, isLoading } = useUserOrganizations(user.id);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const filteredOrgs = useMemo(() => {
    if (!orgs) return [];
    let filtered = orgs;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((org) => org.name.toLowerCase().includes(q));
    }
    return filtered.sort((a, b) =>
      sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [orgs, searchQuery, sortOrder]);

  if (isLoading) return <OrganizationSkeleton />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex w-full flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-sm:min-w-full">
          <Search className="text-muted-foreground absolute top-1/2 left-2 my-auto size-5 -translate-y-1/2" />
          <Input
            className="min-w-full pl-8"
            placeholder="Search for organizations"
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

          <Button size="sm" className="max-[320px]:hidden">
            <Plus />
            New Organization
          </Button>
          <Button size="icon" className="hidden max-[320px]:flex">
            <Plus />
          </Button>
        </div>
      </div>

      {filteredOrgs.length === 0 ? (
        <div className="text-muted-foreground w-full py-4 text-start">
          {searchQuery
            ? "No organizations match your search."
            : "No organizations found."}
        </div>
      ) : (
        <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {filteredOrgs.map((org) => (
            <OrganizationCard key={org.id} {...org} />
          ))}
        </div>
      )}
    </div>
  );
}
