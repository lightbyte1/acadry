import { getTenantBySlug } from "@/lib/server/tenants.server";

export default async function TenantPage({
  params,
}: {
  params: { academySlug: string };
}) {
  const { academySlug } = await params;

  const data = await getTenantBySlug(academySlug);
  console.log(data);

  return <div>TenantPage {data?.name}</div>;
}
