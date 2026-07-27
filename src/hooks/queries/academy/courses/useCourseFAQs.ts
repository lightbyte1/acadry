import { fetchCourseFAQs } from "@/lib/client/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useCourseFAQs(courseId: string) {
  return useQuery({
    queryKey: ["courseFAQs", courseId],
    queryFn: () => fetchCourseFAQs(courseId),
    staleTime: 60_000,
  });
}
