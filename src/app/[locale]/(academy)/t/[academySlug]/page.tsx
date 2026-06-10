import { getTenantBySlug } from "@/lib/server/tenants.server";
import { notFound } from "next/navigation";

export default async function TenantPage({
  params,
}: {
  params: { academySlug: string };
}) {
  const { academySlug } = await params;

  const data = await getTenantBySlug(academySlug);

  if (!data) {
    notFound();
  }

  return <div>TenantPage {data.name}</div>;
}
