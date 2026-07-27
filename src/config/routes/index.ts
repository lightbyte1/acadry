// ─── SAAS ROUTES (acadry.com) ────────────────────────────
export const rootDomain = "https://acadry.vercel.app";

// Require auth + completed onboarding (full_name exists in saas_profiles)
export const onboardingProtectedRoutes = ["/dashboard"];

// Require auth only — no onboarding needed
// Redirect away if onboarding IS complete
export const authProtectedRoutes = ["/onboarding"];

// Must NOT be accessible when authenticated
// Redirect authenticated users away
export const nonAuthRoutes = ["/sign-in", "/sign-up"];

// ─── PLATFORM ROUTES (subdomain context) ─────────────────

// Require auth + tenant_profile on this platform
export const platformProtectedRoutes = ["/dashboard", "/learn", "/profile"];

// Require auth only — no tenant profile needed
// Redirect away if tenant profile IS complete
export const platformAuthRoutes = ["/onboarding"];

// Must NOT be accessible when authenticated on platform
export const platformNonAuthRoutes = ["/sign-in"];

// ─── HELPER ──────────────────────────────────────────────

export function matchesRoute(
  pathname: string,
  routes: string[],
  locales: readonly string[]
): boolean {
  return routes.some((route) => {
    const exactMatch = pathname === route;
    const startsWithMatch = pathname.startsWith(route + "/");
    const localeMatch = locales.some(
      (locale) =>
        pathname === `/${locale}${route}` ||
        pathname.startsWith(`/${locale}${route}/`)
    );
    return exactMatch || startsWithMatch || localeMatch;
  });
}
