import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useCourse } from "@/contexts/academy/AcademyCourseContext";
import { fetchCourseModules } from "@/lib/client/course/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useCourseModules() {
  const { user } = useAcademyContext();
  const { course } = useCourse();

  return useQuery({
    queryKey: ["courseModules", course.id],
    queryFn: () => fetchCourseModules(course.id, user.id),
    staleTime: 30_000,
  });
}
