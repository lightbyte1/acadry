"use server";

import { createServerClient } from "@/supabase/server";

export async function academyOnboard(
  fullName: string,
  academySlug: string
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
    .eq("slug", academySlug)
    .single();

  if (!tenant) {
    return { error: true, message: "Academy not found" };
  }

  const { error: profileError } = await supabase
    .from("tenant_profiles")
    .insert({
      user_id: user.id,
      tenant_id: tenant.id,
      full_name: fullName,
      role: "member",
      status: "active",
    });

  if (profileError) {
    return { error: true, message: profileError.message };
  }

  return { error: false, message: "Onboarded successfully" };
}
