import { Database } from "@/types/supabase.types";
import { SupabaseClient } from "@supabase/supabase-js";

type StudioProfile = Database["public"]["Tables"]["saas_profiles"]["Row"];
type User = { id: string; email?: string };

type StudioAuthState =
  | { status: "not_authenticated" }
  | { status: "needs_onboarding"; user: User }
  | { status: "ready"; user: User; profile: StudioProfile }
  | { status: "connection_error" };

export async function getStudioAuthState(
  supabase: SupabaseClient<Database>
): Promise<StudioAuthState> {
  try {
    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { status: "not_authenticated" };
    }

    // Get studio profile
    const { data: profile } = await supabase
      .from("saas_profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile?.full_name) {
      return { status: "needs_onboarding", user };
    }

    return { status: "ready", user, profile };
  } catch {
    return { status: "connection_error" };
  }
}
