import { useQuery } from "@tanstack/react-query";
import { fetchCourseFiles } from "@/lib/client/academy/courses.client";

export function useCourseFiles(courseId: string) {
  return useQuery({
    queryKey: ["courseFiles", courseId],
    queryFn: () => fetchCourseFiles(courseId),
    staleTime: 60_000,
  });
}
