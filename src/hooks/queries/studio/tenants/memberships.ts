// hooks/queries/studio/memberships.ts
import { createClient } from "@/supabase/client";
import type { Tenant } from "@/types/index.t";
import { queryOptions, useQuery } from "@tanstack/react-query";

export type TenantRole = "owner" | "admin" | "instructor" | "member";
export type Membership = { role: TenantRole; tenant: Tenant };

async function fetchMyMemberships(userId: string): Promise<Membership[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenant_profiles")
    .select("role, tenant:tenants(*)")
    .eq("user_id", userId);

  if (error) throw error;
  return (data ?? []).flatMap((r) =>
    r.tenant ? [{ role: r.role as TenantRole, tenant: r.tenant as Tenant }] : []
  );
}

export const membershipsQuery = (userId?: string) =>
  queryOptions({
    queryKey: ["memberships", userId],
    queryFn: () => fetchMyMemberships(userId!),
    enabled: !!userId,
    staleTime: 5 * 60_000,
  });

export const useMyMemberships = (userId?: string) =>
  useQuery(membershipsQuery(userId));

// Same cache entry, narrowed to one tenant: no extra request
export const useTenantMembership = (userId: string, tenantSlug: string) =>
  useQuery({
    ...membershipsQuery(userId),
    select: (list): Membership | null =>
      list.find((m) => m.tenant.slug === tenantSlug) ?? null,
  });
