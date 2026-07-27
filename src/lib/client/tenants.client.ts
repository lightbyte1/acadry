import { createClient } from "@/supabase/client";
import { Tenant } from "@/types/index.t";

export async function fetchUserTenants(userId: string): Promise<Tenant[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("owner_id", userId);

  if (error || !data) {
    return [];
  }

  return data;
}

export async function fetchOrgTenants(
  organizationId: string
): Promise<Tenant[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("organization_id", organizationId);

  if (error || !data) {
    return [];
  }

  return data;
}

export async function fetchOrgTenantById(
  tenantId: string
): Promise<Tenant | null> {
  const supabase = await createClient();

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

export async function fetchOrgTenantBySlug(
  slug: string
): Promise<Tenant | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}
