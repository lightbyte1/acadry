import { getTenantBySubdomain } from "@/lib/server/tenants.server";

export default async function TenantPage({
  params,
}: {
  params: { academySlug: string };
}) {
  const { academySlug } = await params;

  const data = await getTenantBySubdomain(academySlug);

  if (!data) return <div>No tenant found.</div>;

  return <div>TenantPage {data.name}</div>;
}
