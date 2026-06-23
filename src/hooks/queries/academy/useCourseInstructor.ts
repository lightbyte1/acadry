import { useQuery } from "@tanstack/react-query";
import { fetchCourseInstructor } from "@/lib/client/academy/courses.client";

export function useCourseInstructor(instructorId: string | null | undefined) {
  return useQuery({
    queryKey: ["courseInstructor", instructorId],
    queryFn: () => fetchCourseInstructor(instructorId!),
    enabled: !!instructorId,
    staleTime: 60_000,
  });
}
