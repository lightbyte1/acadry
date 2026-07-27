"use client";

import PageHeader from "@/components/shared/PageHeader";
import ShowListActions, {
  type SortOrder,
} from "@/components/shared/ShowListActions";
import OrgTenantsShow from "@/components/studio/orgs/OrgTenantsShow";
import { useOrg } from "@/contexts/dashboard/OrgContext";
import { useState } from "react";

export default function OrgPage() {
  const { org } = useOrg();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <PageHeader
        title={`Welcome to ${org.name}`}
        action={
          <ShowListActions
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search for platforms"
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            createHref={`/dashboard/orgs/${org.slug}/platforms/new`}
            createLabel="Create Platform"
          />
        }
      />
      <OrgTenantsShow searchQuery={searchQuery} sortOrder={sortOrder} />
    </div>
  );
}
