import { getTenantBySlug } from "@/lib/server/tenants.server";

export default async function TenantPage({
  params,
}: {
  params: { tenant: string };
}) {
  const { tenant } = await params;

  const data = await getTenantBySlug(tenant);
  console.log(data);

  return <div>TenantPage {data?.name}</div>;
}
