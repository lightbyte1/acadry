// components/studio/sidebars/CourseContentSidebarTree.tsx
"use client";
import { CourseContentTree } from "@/components/studio/courses/content-management/CourseContentTree";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import { useCourseContent } from "@/hooks/queries/studio/courses/course-content";
import { useCourseContentSelection } from "@/hooks/studio/courses/useCourseContentSelection";

export function StudioCourseContentSidebarTree() {
  const { course } = useStudioCourse();
  const { selectedLessonId, selectLesson, selectCourse } =
    useCourseContentSelection();
  const { data, isPending } = useCourseContent(course.id);

  return (
    <div className="m-2 mt-4 flex min-h-0 flex-1 flex-col gap-2 outline-none">
      <p className="text-muted-foreground mx-2 text-xs">Course Modules</p>
      {isPending ? (
        <div className="flex flex-col gap-2 px-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton className="h-8 w-full" key={index} />
          ))}
        </div>
      ) : (
        <CourseContentTree
          courseId={course.id}
          modules={data ?? []}
          selectedLessonId={selectedLessonId}
          onSelectLesson={selectLesson}
          onSelectCourse={selectCourse}
        />
      )}
    </div>
  );
}
