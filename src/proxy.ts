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
import { getAcademyAuthState } from "@/services/auth/getAcademyAuthState.services";
import { getStudioAuthState } from "@/services/auth/getStudioAuthState.services";
import { createClient } from "@/supabase/middleware";
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { rootDomain } from "./config/routes";

function extractSubdomain(request: NextRequest): string | null {
  const url = request.url;
  const host = request.headers.get("host") || "";
  const hostname = host.split(":")[0];

  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    const fullUrlMatch = url.match(/http:\/\/([^.]+)\.localhost/);
    if (fullUrlMatch && fullUrlMatch[1]) return fullUrlMatch[1];
    if (hostname.includes(".localhost")) return hostname.split(".")[0];
    return null;
  }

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
  if (intlResponse?.status === 307) return intlResponse;

  // ─── ACADEMY CONTEXT (subdomain) ───────────────────────
  if (subdomain) {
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

    // Public routes — no auth needed, pass through
    if (
      !isPlatformProtectedRoute &&
      !isPlatformAuthRoute &&
      !isPlatformNonAuthRoute
    ) {
      return NextResponse.rewrite(rewrittenUrl);
    }

    // All protected routes need academy state
    let state: Awaited<ReturnType<typeof getAcademyAuthState>>;
    try {
      state = await getAcademyAuthState(supabase, subdomain);
    } catch {
      return NextResponse.rewrite(new URL("/connection-error", request.url));
    }

    if (state.status === "connection_error") {
      return NextResponse.rewrite(new URL("/connection-error", request.url));
    }

    // Tenant doesn't exist or inactive
    if (state.status === "tenant_not_found") {
      return NextResponse.rewrite(new URL("/404", request.url));
    }

    // Sign-in page — redirect away if already has profile
    if (isPlatformNonAuthRoute) {
      if (state.status === "ready" || state.status === "suspended") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Onboarding page — require auth, redirect away if profile exists
    if (isPlatformAuthRoute) {
      if (state.status === "not_authenticated") {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
      if (state.status === "ready") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Protected routes — require auth + profile
    if (isPlatformProtectedRoute) {
      if (state.status === "not_authenticated") {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
      if (state.status === "needs_onboarding") {
        return NextResponse.redirect(new URL("/onboarding", request.url));
      }
      if (state.status === "suspended") {
        return NextResponse.redirect(new URL("/suspended", request.url));
      }
      return NextResponse.rewrite(rewrittenUrl);
    }

    // Fallback
    return NextResponse.rewrite(rewrittenUrl);
  }

  // ─── STUDIO CONTEXT (main domain) ──────────────────────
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

  // Public studio routes — pass through
  if (!isOnboardingProtected && !isAuthProtected && !isNonAuthRoute) {
    return intlResponse || response;
  }

  // All protected routes need studio state
  let studioState: Awaited<ReturnType<typeof getStudioAuthState>>;
  try {
    studioState = await getStudioAuthState(supabase);
    console.log(studioState.status);
  } catch {
    return NextResponse.rewrite(new URL("/connection-error", request.url));
  }

  if (studioState.status === "connection_error") {
    return NextResponse.rewrite(new URL("/connection-error", request.url));
  }

  // Sign-in / sign-up — redirect away if authenticated
  if (isNonAuthRoute) {
    if (studioState.status === "ready") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (studioState.status === "needs_onboarding") {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }
    return intlResponse || response;
  }

  // Onboarding — require auth, redirect away if complete
  if (isAuthProtected) {
    if (studioState.status === "not_authenticated") {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    if (studioState.status === "ready") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return intlResponse || response;
  }

  // Dashboard + protected routes — require auth + onboarding
  if (isOnboardingProtected) {
    if (studioState.status === "not_authenticated") {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    if (studioState.status === "needs_onboarding") {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }
    return intlResponse || response;
  }

  return intlResponse || response;
}

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};
