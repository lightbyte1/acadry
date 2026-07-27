"use client";

import CourseVideoPlayer from "@/components/academy/courses/VideoPlayer";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/AcademyCourseContext";
import { useParams } from "next/navigation";

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { course } = useCourse();
  const { user } = useAcademyContext();

  return (
    <CourseVideoPlayer
      enrolled={true}
      courseId={course.id}
      lessonId={lessonId}
      watermarkLabel={user?.email || "student"}
      price={course.price}
    />
  );
}
