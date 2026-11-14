"use client";

import CourseVideoPlayer from "@/components/academy/courses/VideoPlayer";
import { AcademyLessonNotes } from "@/components/academy/courses/AcademyLessonNotes";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/AcademyCourseContext";
import { useParams } from "next/navigation";

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { course } = useCourse();
  const { user } = useAcademyContext();

  return (
    <div className="flex flex-col gap-6">
      <CourseVideoPlayer
        enrolled={true}
        courseId={course.id}
        lessonId={lessonId}
        watermarkLabel={user?.email || "student"}
        price={course.price}
      />
      <AcademyLessonNotes lessonId={lessonId} />
    </div>
  );
}
