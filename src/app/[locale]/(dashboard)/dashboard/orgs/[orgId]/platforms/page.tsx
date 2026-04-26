import TenantsShow from "@/components/dashboard/tenants/OrgTenantsShow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";

export default function PlatformsPage() {
  const { org } = useOrg();

  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <h3>Your Platforms</h3>
      <div className="flex flex-col gap-4">
        <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-2 my-auto size-5 -translate-y-1/2" />

            <Input
              className="w-full pl-8 sm:max-w-xs"
              size="sm"
              placeholder="Search for platforms"
            />
          </div>
          <div className="flex w-full flex-row-reverse items-center justify-between gap-2 sm:justify-start">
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

            <Button size="sm" className="max-[320px]:hidden">
              <Plus />
              Create Platform
            </Button>
            <Button size="icon" className="hidden max-[320px]:flex">
              <Plus />
            </Button>
          </div>
        </div>
        <TenantsShow orgId={org.id} />
      </div>
    </div>
  );
}
