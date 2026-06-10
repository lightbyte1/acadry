"use client";

import OrganizationTenantsShow from "@/components/studio/organizations/OrgTenantsShow";
import { useOrg } from "@/contexts/dashboard/OrgContext";

export default function OrgPage() {
  const { org } = useOrg();

  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <h3>Welcome to {org!.name}</h3>
      <OrganizationTenantsShow orgId={org!.id} showCreateButton />
    </div>
  );
}
