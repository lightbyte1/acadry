"use client";

import CourseVideoPlayer from "@/components/academy/courses/VideoPlayer";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/AcademyCourseContext";
import { useCourseModules } from "@/hooks/queries/academy/courses/useCourseModules";

export default function CoursePage() {
  const { data: modulesData, isLoading } = useCourseModules();
  const { course } = useCourse();
  const { user } = useAcademyContext();
  console.log(modulesData, isLoading);

  const firstLesson = modulesData?.modules?.[0]?.lessons?.[0];

  if (isLoading) {
    return (
      <div className="bg-accent flex aspect-video w-full items-center justify-center rounded-2xl">
        <p className="text-muted-foreground text-sm">Loading video...</p>
      </div>
    );
  }

  if (!firstLesson) {
    return (
      <div className="bg-accent flex aspect-video w-full items-center justify-center rounded-2xl">
        <p className="text-muted-foreground text-sm">
          No lessons available yet.
        </p>
      </div>
    );
  }

  return (
    <CourseVideoPlayer
      enrolled={true}
      courseId={course.id}
      lessonId={firstLesson.id}
      watermarkLabel={user?.email || "student"}
      price={course.price}
    />
  );
}
