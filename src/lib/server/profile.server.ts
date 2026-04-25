"use server";

import { createServerClient } from "@/supabase/server";
import { UserProfile } from "@/types/index.t";

/**
 * Shared server-side profile actions
 * Used across multiple server components/pages
 */

export type ProfileUpdate = {
  full_name?: string;
  avatar_url?: string | null;
};

export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function updateProfile(
  userId: string,
  updates: ProfileUpdate
): Promise<UserProfile> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
