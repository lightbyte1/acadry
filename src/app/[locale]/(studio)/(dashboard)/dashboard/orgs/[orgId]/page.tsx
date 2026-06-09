"use client";

import OrganizationTenantsShow from "@/components/studio/organizations/OrgTenantsShow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { Link } from "@/i18n/navigation";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";

export default function OrgPage() {
  const { org } = useOrg();

  return (
    <div>
      <div className="container-7xl flex flex-col gap-6 py-12">
        <h3>Welcome to {org!.name}</h3>
        <div className="flex flex-col gap-4">
          <div className="flex w-full flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-sm:min-w-full">
              <Search className="text-muted-foreground absolute top-1/2 left-2 my-auto size-5 -translate-y-1/2" />
              <Input
                className="min-w-full pl-8"
                placeholder="Search for platforms"
              />
            </div>
            <div className="flex w-full flex-1 flex-row-reverse items-center justify-between gap-2 sm:flex-row sm:justify-end">
              <div className="flex items-center gap-2">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Sort ascending"
                  title="Sort ascending"
                >
                  <ArrowDownAZ />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Sort descending"
                  title="Sort descending"
                >
                  <ArrowUpZA />
                </Button>
              </div>

              <Button size="sm" className="relative max-[320px]:hidden">
                <Link
                  href={`/dashboard/orgs/${org.id}/platforms/new`}
                  className="absolute inset-0"
                />
                <Plus />
                Create Platform
              </Button>
              <Button size="icon" className="hidden max-[320px]:flex">
                <Plus />
              </Button>
            </div>
          </div>
          <OrganizationTenantsShow orgId={org!.id} />
        </div>
      </div>
    </div>
  );
}
