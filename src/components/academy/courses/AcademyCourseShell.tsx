"use client";

import CourseHero from "@/components/academy/courses/CourseHero";
import CourseModules from "@/components/academy/courses/CourseModules";
import CourseTabs from "@/components/academy/courses/CourseTabs";
import type { Course } from "@/components/academy/courses/types";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/AcademyCourseContext";
import { useCourseFAQs } from "@/hooks/queries/academy/courses/useCourseFAQs";
import { useCourseFiles } from "@/hooks/queries/academy/courses/useCourseFiles";
import { useCourseModules } from "@/hooks/queries/academy/courses/useCourseModules";
import { useCourseReviews } from "@/hooks/queries/academy/courses/useCourseReviews";
import { usePathname } from "@/i18n/navigation";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export default function AcademyCourseShell({ children }: Props) {
  const { course: courseRow, enrollment } = useCourse();
  const { user } = useAcademyContext();

  const pathname = usePathname();
  const lessonMatch = pathname.match(/\/lessons\/([^/]+)$/);
  const activeLessonId = lessonMatch?.[1];

  const { data: modulesData } = useCourseModules();
  const { data: files } = useCourseFiles(courseRow.id);
  const { data: reviewsData } = useCourseReviews(courseRow.id);
  const { data: faqs } = useCourseFAQs(courseRow.id);

  const enrolled = !!enrollment;

  const course: Course = {
    id: courseRow.id,
    title: courseRow.title,
    category: courseRow.category,
    description: courseRow.description,
    lessons: modulesData?.totalLessons ?? 0,
    duration: courseRow.duration ?? "",
    rate: courseRow.rate ?? 0,
    price: courseRow.price,
    thumbnailUrl: courseRow.thumbnail_url ?? undefined,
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
