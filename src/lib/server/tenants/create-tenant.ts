"use server";

import type { CreateTenantFormData } from "@/schemas/studio/create-tenant.schema";
import { getStudioAuthState } from "@/services/auth/getStudioAuthState.services";
import { createServerClient } from "@/supabase/server";
import type { Database } from "@/types/supabase.types";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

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
      slug: data.slug,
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

export async function checkSlugAvailability(slug: string) {
  const supabase = await createServerClient();
  const { data } = await supabase
    .from("tenants")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  return { available: !data };
}
