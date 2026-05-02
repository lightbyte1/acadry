import {
  authProtectedRoutes,
  matchesRoute,
  nonAuthRoutes,
  onboardingProtectedRoutes,
  platformAuthRoutes,
  platformNonAuthRoutes,
  platformProtectedRoutes,
} from "@/config/routes";
import { routing } from "@/i18n/routing";
import { createClient } from "@/supabase/middleware";
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { rootDomain } from "./lib/utils";

function extractSubdomain(request: NextRequest): string | null {
  const url = request.url;
  const host = request.headers.get("host") || "";
  const hostname = host.split(":")[0];

  // Local development
  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    const fullUrlMatch = url.match(/http:\/\/([^.]+)\.localhost/);
    if (fullUrlMatch && fullUrlMatch[1]) {
      return fullUrlMatch[1];
    }
    if (hostname.includes(".localhost")) {
      return hostname.split(".")[0];
    }
    return null;
  }

  // Production
  const rootDomainFormatted = rootDomain.split(":")[0];

  if (hostname.includes("---") && hostname.endsWith(".vercel.app")) {
    const parts = hostname.split("---");
    return parts.length > 0 ? parts[0] : null;
  }

  const isSubdomain =
    hostname !== rootDomainFormatted &&
    hostname !== `www.${rootDomainFormatted}` &&
    hostname.endsWith(`.${rootDomainFormatted}`);

  return isSubdomain ? hostname.replace(`.${rootDomainFormatted}`, "") : null;
}

const intlMiddleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const subdomain = extractSubdomain(request);
  const { supabase, response } = createClient(request);

  // Run i18n middleware first
  const intlResponse = intlMiddleware(request);
  if (intlResponse?.status === 307) {
    return intlResponse;
  }

  // ─── PLATFORM CONTEXT ──────────────────────────────────
  if (subdomain) {
    // Fetch tenant once — reuse everywhere
    const { data: tenantData } = await supabase
      .from("tenants")
      .select("id, status")
      .eq("slug", subdomain)
      .single();

    // Tenant doesn't exist or is not active
    if (!tenantData || tenantData.status !== "active") {
      return NextResponse.rewrite(new URL("/404", request.url));
    }

    const rewrittenUrl = new URL(
      `${pathname.replace(
        /^\/([^/]+)/,
        (_: string, locale: string) => `/${locale}/t/${subdomain}`
      )}`,
      request.url
    );

    const isPlatformProtectedRoute = matchesRoute(
      pathname,
      platformProtectedRoutes,
      routing.locales
    );

    const isPlatformAuthRoute = matchesRoute(
      pathname,
      platformAuthRoutes,
      routing.locales
    );

    const isPlatformNonAuthRoute = matchesRoute(
      pathname,
      platformNonAuthRoutes,
      routing.locales
    );

    // Public routes — pass through freely
    if (
      !isPlatformProtectedRoute &&
      !isPlatformAuthRoute &&
      !isPlatformNonAuthRoute
    ) {
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Need user for all remaining checks
    const user = (await supabase.auth.getUser()).data.user;

    // Helper — get tenant profile once
    const getTenantProfile = async () => {
      if (!user) return null;
      const { data } = await supabase
        .from("tenant_profiles")
        .select("*")
        .eq("user_id", user.id)
        .eq("tenant_id", tenantData.id)
        .single();
      return data ?? null;
    };

    // Platform sign-in page
    // Redirect away if already has profile here
    if (isPlatformNonAuthRoute) {
      if (user) {
        const tenantProfile = await getTenantProfile();
        if (tenantProfile) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Platform onboarding page
    // Require auth — redirect away if profile already exists
    if (isPlatformAuthRoute) {
      if (!user) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
      const tenantProfile = await getTenantProfile();
      if (tenantProfile) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Platform protected routes (dashboard, learn, profile)
    // Require auth + active tenant profile
    if (isPlatformProtectedRoute) {
      if (!user) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }

      const tenantProfile = await getTenantProfile();

      if (!tenantProfile) {
        return NextResponse.redirect(new URL("/onboarding", request.url));
      }

      if (
        tenantProfile.status === "suspended" ||
        tenantProfile.status === "banned"
      ) {
        return NextResponse.redirect(new URL("/suspended", request.url));
      }

      return NextResponse.rewrite(rewrittenUrl);
    }

    // Fallback — rewrite to platform
    return NextResponse.rewrite(rewrittenUrl);
  }

  // ─── SAAS CONTEXT ──────────────────────────────────────
  const user = (await supabase.auth.getUser()).data.user;

  const isOnboardingProtected = matchesRoute(
    pathname,
    onboardingProtectedRoutes,
    routing.locales
  );
  const isAuthProtected = matchesRoute(
    pathname,
    authProtectedRoutes,
    routing.locales
  );
  const isNonAuthRoute = matchesRoute(pathname, nonAuthRoutes, routing.locales);

  // Helper — get saas profile
  const getSaasProfile = async () => {
    if (!user) return null;
    const { data } = await supabase
      .from("saas_profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    return data ?? null;
  };

  // Sign-in / sign-up pages
  // Redirect away if already authenticated
  if (isNonAuthRoute && user) {
    const profile = await getSaasProfile();
    const redirectUrl = profile?.full_name ? "/dashboard" : "/onboarding";
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // Dashboard and other saas protected routes
  // Require auth + completed onboarding
  if (isOnboardingProtected) {
    if (!user) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    const profile = await getSaasProfile();
    if (!profile?.full_name) {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }
  }

  // Onboarding route
  // Require auth — redirect away if onboarding already complete
  if (isAuthProtected) {
    if (!user) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    const profile = await getSaasProfile();
    if (profile?.full_name) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return intlResponse || response;
}

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};
