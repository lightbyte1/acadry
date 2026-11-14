"use client";

import EmptyState from "@/components/shared/EmptyState";
import type { SortOrder } from "@/components/shared/ShowListActions";
import StudioCourseCard from "@/components/studio/courses/StudioCourseCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useTenant } from "@/contexts/dashboard/TenantContext";
import { useTenantCourses } from "@/hooks/queries/shared/courses";
import { BookOpen, Plus } from "lucide-react";

function CoursesSkeleton() {
  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="flex min-h-18 min-w-full flex-col p-4" />
      ))}
    </div>
  );
}

export default function StudioCoursesShow({
  searchQuery,
}: {
  searchQuery: string;
  sortOrder: SortOrder;
}) {
  const { tenant } = useTenant();

  if (!tenant) {
    return (
      <div className="text-muted-foreground w-full py-4 text-start">
        No platform found.
      </div>
    );
  }

  const { data: courses, isLoading } = useTenantCourses(tenant.id);
  console.log(courses);

  if (isLoading) return <CoursesSkeleton />;

  if (!courses || courses.length === 0) {
    if (searchQuery) {
      return (
        <div className="text-muted-foreground w-full py-4 text-start">
          No courses match your search.
        </div>
      );
    }
    return (
      <EmptyState
        icon={<BookOpen />}
        title="Create your first course"
        description="Start building your course catalog by creating your first course."
        action={{
          label: "Create Course",
          href: `/dashboard/platforms/${tenant.slug}/courses/new`,
          icon: <Plus />,
        }}
      />
    );
  }

  return (
    <div className="grid w-full gap-4 max-md:grid-cols-2 max-sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <StudioCourseCard key={course.id} {...course} />
      ))}
    </div>
  );
}
