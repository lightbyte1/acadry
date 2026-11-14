"use client";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export function useCourseContentSelection() {
  const router = useRouter();
  const pathname = usePathname();
  const selectedLessonId = useSearchParams().get("lesson");

  const selectLesson = useCallback(
    (lessonId: string) =>
      router.replace(`${pathname}?lesson=${lessonId}`, { scroll: false }),
    [pathname, router]
  );
  const selectCourse = useCallback(
    () => router.replace(pathname, { scroll: false }),
    [pathname, router]
  );

  return { selectedLessonId, selectLesson, selectCourse };
}
