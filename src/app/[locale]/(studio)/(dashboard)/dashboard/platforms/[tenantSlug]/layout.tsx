import { TenantProvider } from "@/contexts/dashboard/TenantContext";
import { getTenantBySlug } from "@/lib/server/tenants.server";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) return <div>Tenant Not Found</div>;

  return <TenantProvider tenant={tenant}>{children}</TenantProvider>;
}
