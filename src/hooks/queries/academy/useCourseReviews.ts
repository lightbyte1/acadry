import { useQuery } from "@tanstack/react-query";
import { fetchCourseReviews } from "@/lib/client/academy/courses.client";

export function useCourseReviews(courseId: string) {
  return useQuery({
    queryKey: ["courseReviews", courseId],
    queryFn: () => fetchCourseReviews(courseId),
    staleTime: 30_000,
  });
}
