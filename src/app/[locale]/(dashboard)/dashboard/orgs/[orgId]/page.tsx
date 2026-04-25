import OrganizationTenantsShow from "@/components/dashboard/tenants/OrgTenantsShow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { ArrowDownAZ, ArrowUpZA, Plus, Search } from "lucide-react";

export default async function OrgPage() {
  const {org} = useOrg()

  if (!org) {
    return <div>No organization found</div>;
  }

  return (
    <div>
      <div className="flex flex-col gap-6 container-7xl py-12">
        <h3>Welcome to {org.name}</h3>
      <div className="flex flex-col gap-4">
        <div className="flex w-full justify-between flex-col-reverse sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative flex-1 max-sm:min-w-full">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-5 text-muted-foreground my-auto" />
            <Input
              className="min-w-full pl-8"
              size="sm"
              placeholder="Search for platforms"
            />
          </div>
          <div className="flex items-center flex-row-reverse sm:flex-row justify-between sm:justify-end w-full gap-2 flex-1">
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
              New Platform
            </Button>
            <Button size="icon" className="max-[320px]:flex hidden">
              <Plus />
            </Button>
          </div>
        </div>
        <OrganizationTenantsShow orgId={org.id} />
        </div>
      </div>
    </div>
    );
}