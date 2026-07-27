import { fetchCourseFiles } from "@/lib/client/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useCourseFiles(courseId: string) {
  return useQuery({
    queryKey: ["courseFiles", courseId],
    queryFn: () => fetchCourseFiles(courseId),
    staleTime: 60_000,
  });
}
