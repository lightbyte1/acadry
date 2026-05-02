"use server";

import { OnboardingFormData } from "@/schemas/onboarding/onboarding.schema";
import { createServerClient } from "@/supabase/server";

export async function onboard(data: OnboardingFormData) {
  const supabase = await createServerClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: true, message: "User not authenticated" };
  }

  // Build full_name
  const fullName = data.last_name
    ? `${data.first_name} ${data.last_name}`.trim()
    : data.first_name;

  // Upsert saas_profile
  // Using upsert because the trigger may or may not have
  // created the row already depending on your auth setup
  const { data: profile, error: profileError } = await supabase
    .from("saas_profiles")
    .upsert(
      {
        id: user.id,
        email: user.email,
        full_name: fullName,
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (profileError) {
    return {
      error: true,
      message: "Failed to update profile",
      details: profileError,
    };
  }

  if (!profile) {
    return { error: true, message: "Profile not found" };
  }

  // Create organization + auto-insert owner membership via RPC
  try {
    const orgId = await createOrganization(data.organization_name);
    return {
      error: false,
      message: "Onboarded successfully",
      data: { profile, orgId },
    };
  } catch (error) {
    return {
      error: true,
      message: "Failed to create organization",
      details: error,
    };
  }
}

export async function createOrganization(name: string) {
  const supabase = await createServerClient();

  const { data, error } = await supabase.rpc("create_organization_with_owner", {
    org_name: name,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
