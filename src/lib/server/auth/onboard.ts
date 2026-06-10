"use server";

import { OnboardingFormData } from "@/schemas/studio/studio-onboarding.schema";
import { createServerClient } from "@/supabase/server";

export async function onboard(data: OnboardingFormData) {
  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: true, message: "User not authenticated" };
  }

  const fullName = data.full_name;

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
