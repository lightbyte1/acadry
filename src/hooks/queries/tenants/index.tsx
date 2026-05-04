import {
  fetchOrgTenantById,
  fetchOrgTenants,
  fetchUserTenants,
} from "@/lib/client/tenants.client";
import { useQuery } from "@tanstack/react-query";

export function useUserTenants(userId: string) {
  return useQuery({
    queryKey: ["userIdTenant", userId],
    queryFn: () => fetchUserTenants(userId),
  });
}

export function useOrgTenants(organizationId: string) {
  return useQuery({
    queryKey: ["organizationTenants", organizationId],
    queryFn: () => fetchOrgTenants(organizationId),
  });
}

export function useOrgTenantById(tenantId: string) {
  return useQuery({
    queryKey: ["organizationTenant", tenantId],
    queryFn: () => fetchOrgTenantById(tenantId),
  });
}
