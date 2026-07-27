import { fetchCourseReviews } from "@/lib/client/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useCourseReviews(courseId: string) {
  return useQuery({
    queryKey: ["courseReviews", courseId],
    queryFn: () => fetchCourseReviews(courseId),
    staleTime: 30_000,
  });
}
