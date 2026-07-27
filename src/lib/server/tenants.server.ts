"use server";

import type { CreateTenantFormData } from "@/schemas/studio/create-tenant.schema";
import { getStudioAuthState } from "@/services/auth/getStudioAuthState.services";
import { createServerClient } from "@/supabase/server";
import { Tenant } from "@/types/index.t";
import type { Database } from "@/types/supabase.types";
import { cache } from "react";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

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

export async function getTenantBySubdomain(
  subdomain: string
): Promise<Tenant | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("subdomain", subdomain)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export const getTenantBySlug = cache(async (platformSlug: string) => {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*, org:organizations!inner(id, slug)")
    .eq("slug", platformSlug)
    .single();

  if (error || !data) return;
  return data; // includes data.id — the real tenant_id
});

export async function createTenant(orgId: string, data: CreateTenantFormData) {
  const supabase = await createServerClient();
  const user = await getStudioAuthState(supabase);

  if (user.status !== "ready")
    return {
      error: true as const,
      message: "Error: user not authenticated.",
    };

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .insert({
      organization_id: orgId,
      owner_id: user.profile.id,
      name: data.name,
      subdomain: data.slug,
      status: "active",
      plan: "free",
    })
    .select()
    .single();

  if (tenantError) {
    if (tenantError.code === "23505") {
      return { error: true as const, message: "Subdomain already taken" };
    }
    return { error: true as const, message: "Failed to create platform" };
  }

  const { error: profileError } = await supabase
    .from("tenant_profiles")
    .insert({
      user_id: tenant.owner_id,
      tenant_id: tenant.id,
      role: "owner",
      status: "active",
      full_name: user.profile.full_name,
      avatar_url: user.profile.avatar_url,
    });

  if (profileError) {
    return {
      error: true as const,
      message: "Failed to create platform profile",
    };
  }

  return { error: false as const, data: tenant as TenantRow };
}

export async function checkSlugAvailability(subdomain: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("tenants")
    .select("id")
    .eq("subdomain", subdomain)
    .maybeSingle();
  return { available: !data };
}
