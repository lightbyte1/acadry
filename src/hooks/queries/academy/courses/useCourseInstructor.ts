import { fetchCourseInstructor } from "@/lib/client/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useCourseInstructor(instructorId: string | null | undefined) {
  return useQuery({
    queryKey: ["courseInstructor", instructorId],
    queryFn: () => fetchCourseInstructor(instructorId!),
    enabled: !!instructorId,
    staleTime: 60_000,
  });
}
