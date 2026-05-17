"use server";

import { OnboardingFormData } from "@/schemas/onboarding/onboarding.schema";
import { createServerClient } from "@/supabase/server";

export async function onboard(data: OnboardingFormData) {
  console.log("[onboard] Received data:", data);
  const supabase = await createServerClient();
  console.log("[onboard] Supabase client created.");

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.log("[onboard] User not authenticated", { authError, user });
    return { error: true, message: "User not authenticated" };
  } else {
    console.log("[onboard] Authenticated user:", user);
  }

  // Build full_name
  const fullName = data.last_name
    ? `${data.first_name} ${data.last_name}`.trim()
    : data.first_name;
  console.log("[onboard] Built fullName:", fullName);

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
    console.log("[onboard] Profile upsert error:", profileError);
    return {
      error: true,
      message: "Failed to update profile",
      details: profileError,
    };
  }

  if (!profile) {
    console.log("[onboard] Profile upsert returned null profile");
    return { error: true, message: "Profile not found" };
  }

  console.log("[onboard] Upserted/loaded profile:", profile);

  // Create organization + auto-insert owner membership via RPC
  try {
    console.log(
      "[onboard] Creating organization with name:",
      data.organization_name
    );
    const orgId = await createOrganization(data.organization_name);
    console.log("[onboard] Organization created (orgId):", orgId);
    console.log("[onboard] Returning profile and orgId:", { profile, orgId });
    return {
      error: false,
      message: "Onboarded successfully",
      data: { profile, orgId },
    };
  } catch (error) {
    console.log("[onboard] Error while creating organization:", error);
    return {
      error: true,
      message: "Failed to create organization",
      details: error,
    };
  }
}

export async function createOrganization(name: string) {
  console.log("[createOrganization] Creating org with name:", name);
  const supabase = await createServerClient();
  console.log("[createOrganization] Supabase client created.");

  const { data, error } = await supabase.rpc("create_organization_with_owner", {
    org_name: name,
  });

  if (error) {
    console.log("[createOrganization] RPC error:", error);
    throw new Error(error.message);
  }

  console.log("[createOrganization] Org created with data:", data);
  return data;
}
