"use server";

import { createServerClient } from "@/supabase/server";

export type SaasProfileUpdate = {
  full_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
};

export type TenantProfileUpdate = {
  full_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
  username?: string | null;
};

// ─── SAAS PROFILES ───────────────────────────────────────

export async function getSaasProfile(userId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("saas_profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function updateSaasProfile(
  userId: string,
  updates: SaasProfileUpdate
) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("saas_profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ─── TENANT PROFILES ─────────────────────────────────────

export async function getTenantProfile(userId: string, tenantId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenant_profiles")
    .select("*")
    .eq("user_id", userId)
    .eq("tenant_id", tenantId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function createTenantProfile(
  userId: string,
  tenantId: string,
  profile: TenantProfileUpdate & { role?: string }
) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenant_profiles")
    .insert({
      user_id: userId,
      tenant_id: tenantId,
      role: profile.role ?? "member",
      status: "active",
      ...profile,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTenantProfile(
  userId: string,
  tenantId: string,
  updates: TenantProfileUpdate
) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tenant_profiles")
    .update(updates)
    .eq("user_id", userId)
    .eq("tenant_id", tenantId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
