"use client";

import CourseHero from "@/components/academy/courses/CourseHero";
import CourseInstructor from "@/components/academy/courses/CourseInstructor";
import CourseModules from "@/components/academy/courses/CourseModules";
import CourseTabs from "@/components/academy/courses/CourseTabs";
import type { Course } from "@/components/academy/courses/types";
import { useAcademy } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/CourseContext";
import { useCourseFAQs } from "@/hooks/queries/academy/useCourseFAQs";
import { useCourseFiles } from "@/hooks/queries/academy/useCourseFiles";
import { useCourseInstructor } from "@/hooks/queries/academy/useCourseInstructor";
import { useCourseModules } from "@/hooks/queries/academy/useCourseModules";
import { useCourseReviews } from "@/hooks/queries/academy/useCourseReviews";
import { usePathname } from "@/i18n/navigation";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export default function CourseShell({ children }: Props) {
  const { course: courseRow, enrollment } = useCourse();
  const { user } = useAcademy();

  const pathname = usePathname();
  const lessonMatch = pathname.match(/\/lessons\/([^/]+)$/);
  const activeLessonId = lessonMatch?.[1];

  const { data: modulesData } = useCourseModules();
  const { data: instructor } = useCourseInstructor(courseRow.instructor_id);
  const { data: files } = useCourseFiles(courseRow.id);
  const { data: reviewsData } = useCourseReviews(courseRow.id);
  const { data: faqs } = useCourseFAQs(courseRow.id);

  const enrolled = !!enrollment;

  const course: Course = {
    id: courseRow.id,
    title: courseRow.title,
    category: courseRow.category ?? "",
    description: courseRow.description ?? "",
    whatYoullLearn: (courseRow.what_youll_learn as string[]) ?? [],
    lessons: modulesData?.totalLessons ?? 0,
    duration: courseRow.duration ?? "",
    rating: courseRow.rating ?? 0,
    reviewCount: courseRow.review_count ?? 0,
    price: courseRow.price ?? "",
    previewVideoUrl: courseRow.preview_video_id ?? undefined,
    thumbnailUrl: courseRow.thumbnail_url ?? undefined,
    instructor: instructor ?? {
      id: "",
      name: "",
      title: "",
      rating: 0,
      students: 0,
      courses: 0,
      bio: "",
    },
    modules: modulesData?.modules ?? [],
    files: files ?? [],
    reviews: reviewsData?.reviews ?? [],
    faqs: faqs ?? [],
  };

  return (
    <div className="grid gap-12 py-4 lg:grid-cols-[1fr_auto] lg:gap-16">
      <div className="flex min-w-0 flex-col gap-6">
        {children}
        <CourseHero course={course} enrolled={enrolled} onEnroll={() => {}} />
        <CourseInstructor instructor={course.instructor} />
        <CourseTabs course={course} enrolled={enrolled} />
      </div>
      <div className="min-w-lg pr-4 max-lg:max-w-none lg:sticky lg:top-0 lg:self-start xl:pr-6">
        <CourseModules
          courseTitle={course.title}
          modules={course.modules}
          enrolled={enrolled}
          totalLessons={modulesData?.totalLessons ?? 0}
          completedLessons={modulesData?.completedLessons ?? 0}
          activeLessonId={activeLessonId}
        />
      </div>
    </div>
  );
}
