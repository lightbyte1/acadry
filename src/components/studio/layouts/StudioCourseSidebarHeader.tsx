"use client";

import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

export function CourseHeader({ backHref }: { backHref: string }) {
  const { course } = useStudioCourse();

  return (
    <div className="flex min-w-0 flex-col gap-0.5 px-4 pt-2">
      <Link
        href={backHref}
        className="text-muted-foreground hover:text-foreground focus-visible:text-foreground inline-flex w-fit items-center gap-1 text-xs underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-none"
      >
        <ArrowLeft className="size-3" />
        Course
      </Link>
      <span className="truncate text-base font-medium" title={course.title}>
        {course.title}
      </span>
    </div>
  );
}
