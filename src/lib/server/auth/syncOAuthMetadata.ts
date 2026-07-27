import { createServerClient } from "@/supabase/server";

export async function syncOAuthMetadata() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;

  const oauthAvatarUrl =
    data.user.user_metadata?.avatar_url ??
    data.user.user_metadata?.picture ??
    data.user.user_metadata?.avatar ??
    null;

  if (!oauthAvatarUrl) return;

  await supabase
    .from("saas_profiles")
    .upsert(
      {
        id: data.user.id,
        email: data.user.email,
        oauth_avatar_url: oauthAvatarUrl,
      },
      { onConflict: "id" }
    );
}
