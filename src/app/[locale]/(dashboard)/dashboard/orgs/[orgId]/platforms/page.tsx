import TenantsShow from "@/components/dashboard/tenants/OrgTenantsShow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";

export default function PlatformsPage() {
  const {org} = useOrg()
  
  return (
    <div className="flex flex-col gap-6 container-7xl py-12">
      <h3>Your Platforms</h3>
      <div className="flex flex-col gap-4">
        <div className="flex w-full justify-between flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-5 text-muted-foreground my-auto" />

            <Input
              className="w-full sm:max-w-xs pl-8"
              size="sm"
              placeholder="Search for platforms"
            />
          </div>
          <div className="flex items-center justify-between sm:justify-start flex-row-reverse w-full gap-2">
            <div className="flex gap-2 items-center">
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

            <Button size="sm" className="max-[320px]:hidden">
              <Plus />
              Create Platform
            </Button>
            <Button size="icon" className="max-[320px]:flex hidden">
              <Plus />
            </Button>
          </div>
        </div>
        <TenantsShow orgId={org!.id} />
      </div>
    </div>
  );
}
