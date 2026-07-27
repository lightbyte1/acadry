import { syncOAuthMetadata } from "@/lib/server/auth/syncOAuthMetadata";
import { createServerClient } from "@/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  // Sync OAuth metadata (avatar_url) from the identity provider
  await syncOAuthMetadata();

  // Redirect to dashboard — middleware handles the rest
  // Studio → checks saas_profiles → onboarding or dashboard
  // Academy → checks tenant_profiles → onboarding or dashboard
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const destination = "/dashboard";

  if (isLocal) {
    return NextResponse.redirect(`${origin}${destination}`);
  } else if (forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}${destination}`);
  } else {
    return NextResponse.redirect(`${origin}${destination}`);
  }
}
