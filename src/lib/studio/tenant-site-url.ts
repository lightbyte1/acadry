/**
 * Public URL of a tenant's website, used by the "View site" button.
 *
 * Placeholder: builds `https://<slug>.<root domain>`. Replace with your real
 * source of truth (custom domain first, then the platform subdomain) once the
 * Domains page exists.
 */
export function getTenantSiteUrl(slug?: string): string | undefined {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  if (!slug || !root) return undefined;
  return `https://${slug}.${root}`;
}
