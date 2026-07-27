"use server";

import { createServerClient } from "@/supabase/server";
import { uploadAvatar } from "@/lib/server/storage.server";

export async function academyOnboard(
  fullName: string,
  academySlug: string,
  avatarBase64?: string
) {
  if (!fullName || !academySlug) {
    return { error: true, message: "Missing required fields" };
  }

  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: true, message: "User not authenticated" };
  }

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id")
    .eq("subdomain", academySlug)
    .single();

  if (!tenant) {
    return { error: true, message: "Academy not found" };
  }

  let avatarUrl: string | null = null;
  if (avatarBase64) {
    try {
      avatarUrl = await uploadAvatar(user.id, tenant.id, avatarBase64);
    } catch {
      return { error: true, message: "Failed to upload avatar" };
    }
  }

  const { error: profileError } = await supabase
    .from("tenant_profiles")
    .upsert(
      {
        user_id: user.id,
        tenant_id: tenant.id,
        full_name: fullName,
        avatar_url: avatarUrl,
        role: "member",
        status: "active",
      },
      { onConflict: "user_id,tenant_id" }
    );

  if (profileError) {
    return { error: true, message: profileError.message };
  }

  return { error: false, message: "Onboarded successfully" };
}
