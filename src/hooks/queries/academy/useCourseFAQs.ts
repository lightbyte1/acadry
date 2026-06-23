import { useQuery } from "@tanstack/react-query";
import { fetchCourseFAQs } from "@/lib/client/academy/courses.client";

export function useCourseFAQs(courseId: string) {
  return useQuery({
    queryKey: ["courseFAQs", courseId],
    queryFn: () => fetchCourseFAQs(courseId),
    staleTime: 60_000,
  });
}
