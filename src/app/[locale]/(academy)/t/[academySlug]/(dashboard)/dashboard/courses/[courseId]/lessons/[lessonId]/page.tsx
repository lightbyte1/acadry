"use client";

import { useParams } from "next/navigation";
import CourseVideoPlayer from "@/components/academy/courses/VideoPlayer";
import { useAcademy } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/CourseContext";

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { course } = useCourse();
  const { user } = useAcademy();

  return (
    <CourseVideoPlayer
      enrolled={true}
      courseId={course.id}
      lessonId={lessonId}
      watermarkLabel={user?.email || "student"}
      price={course.price ?? ""}
    />
  );
}
