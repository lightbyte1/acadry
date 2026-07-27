"use client";

import PageHeader from "@/components/shared/PageHeader";
import ShowListActions, {
  type SortOrder,
} from "@/components/shared/ShowListActions";
import StudioCoursesShow from "@/components/studio/courses/StudioCoursesShow";
import { useTenant } from "@/contexts/dashboard/TenantContext";
import { useState } from "react";

export default function TenantCoursesPage() {
  const { tenant } = useTenant();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Platform Courses"
        description="Create and manage courses offered on your platform."
        action={
          <ShowListActions
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search for courses"
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            createHref={
              tenant
                ? `/dashboard/platforms/${tenant.slug}/courses/new`
                : undefined
            }
            createLabel="Create Course"
          />
        }
      />
      <StudioCoursesShow searchQuery={searchQuery} sortOrder={sortOrder} />
    </div>
  );
}
