import { fetchUserOrganizations } from "@/lib/client/organizations.client";
import { useQuery } from "@tanstack/react-query";

export function useUserOrganizations(userId: string) {
  return useQuery({
    queryKey: ["userIdOrgs", userId],
    queryFn: () => fetchUserOrganizations(userId),
  });
}
