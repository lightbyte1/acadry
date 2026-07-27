import { OrgProvider } from "@/contexts/dashboard/OrgContext";
import { getOrganizationBySlug } from "@/lib/server/organizations.server";

export default async function OrgLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const org = await getOrganizationBySlug(orgSlug);

  if (!org) {
    return <div>No organization found</div>;
  }

  return <OrgProvider org={org}>{children}</OrgProvider>;
}
