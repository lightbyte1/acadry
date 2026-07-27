import { syncOAuthMetadata } from "@/lib/server/auth/syncOAuthMetadata";
import { getSaasProfile } from "@/lib/server/profile.server";
import { createServerClient } from "@/supabase/server";

export async function getInitialAuthState() {
  try {
    const supabase = await createServerClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      return { user: null, profile: null };
    }

    // Sync OAuth metadata (avatar_url) from the identity provider
    await syncOAuthMetadata();

    const profile = await getSaasProfile(data.user.id);

    return {
      user: data.user,
      profile,
    };
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Error in getInitialAuthState:", error);
    }
    return { user: null, profile: null };
  }
}
