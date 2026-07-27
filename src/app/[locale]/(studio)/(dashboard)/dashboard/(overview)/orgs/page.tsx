"use client";

import PageHeader from "@/components/shared/PageHeader";
import ShowListActions, {
  type SortOrder,
} from "@/components/shared/ShowListActions";
import OrganizationsShow from "@/components/studio/orgs/OrganizationsShow";
import { useState } from "react";

export default function OrganizationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <PageHeader
        title="Your Organizations"
        action={
          <ShowListActions
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search for organizations"
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            createHref="/dashboard/orgs/new"
            createLabel="New Organization"
          />
        }
      />
      <OrganizationsShow searchQuery={searchQuery} sortOrder={sortOrder} />
    </div>
  );
}
