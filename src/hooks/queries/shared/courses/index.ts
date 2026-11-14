import { fetchCoursesByTenantId } from "@/lib/client/course/courses.client";
import { useQuery } from "@tanstack/react-query";

export function useTenantCourses(tenantId: string | undefined) {
  return useQuery({
    queryKey: ["tenantCourses", tenantId],
    queryFn: () => fetchCoursesByTenantId(tenantId!),
    enabled: !!tenantId,
  });
}
