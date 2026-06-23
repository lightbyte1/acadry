import { useQuery } from "@tanstack/react-query";
import { fetchCourseModules } from "@/lib/client/academy/courses.client";
import { useAcademy } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/CourseContext";

export function useCourseModules() {
  const { user } = useAcademy();
  const { course } = useCourse();

  return useQuery({
    queryKey: ["courseModules", course.id],
    queryFn: () => fetchCourseModules(course.id, user.id),
    staleTime: 30_000,
  });
}
