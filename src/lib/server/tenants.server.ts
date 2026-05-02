"use server";

import { createServerClient } from "@/supabase/server";
import { Tenant } from "@/types/index.t";

const ALLOWED_ROLES = ["owner", "admin", "teacher", "assistant"];

export async function getUserTenants(userId: string): Promise<Tenant[]> {
  const supabase = await createServerClient();

  const { data: memberships } = await supabase
    .from("tenant_profiles")
    .select("tenant_id, role")
    .eq("user_id", userId)
    .in("role", ALLOWED_ROLES);

  const { data: ownedTenants } = await supabase
    .from("tenants")
    .select("*")
    .eq("owner_id", userId)
    .order("name", { ascending: true });

  const tenantIds = new Set<string>();

  memberships?.forEach((m) => tenantIds.add(m.tenant_id));

  // Add owned tenants
  ownedTenants?.forEach((t) => tenantIds.add(t.id));

  if (tenantIds.size === 0) {
    return ownedTenants || [];
  }

  const { data: allTenants } = await supabase
    .from("tenants")
    .select("*")
    .in("id", Array.from(tenantIds))
    .order("name", { ascending: true });

  return allTenants || ownedTenants || [];
}

export async function getTenantsByOrganizationId(
  organizationId: string
): Promise<Tenant[]> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("organization_id", organizationId)
    .order("name", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function getTenantById(tenantId: string): Promise<Tenant | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", tenantId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function getTenantBySlug(
  tenantSlug: string
): Promise<Tenant | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", tenantSlug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}
