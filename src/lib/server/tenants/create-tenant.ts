"use server";

import type { CreateTenantFormData } from "@/schemas/studio/create-tenant.schema";
import { createServerClient } from "@/supabase/server";
import type { Database } from "@/types/supabase.types";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

export async function createTenant(orgId: string, data: CreateTenantFormData) {
  const supabase = await createServerClient();

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .insert({
      organization_id: orgId,
      owner_id: (await supabase.auth.getUser()).data.user?.id!,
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
      full_name: null,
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
