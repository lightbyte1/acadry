import { OrgProvider } from "@/contexts/dashboard/OrgContext";
import { getOrganizationById } from "@/lib/server/organizations.server";

export default async function OrgLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; orgId: string }>;
}) {
  const { orgId } = await params;
  const org = await getOrganizationById(orgId);

  if (org) {
    return <div>No organization found</div>;
  }

  return <OrgProvider org={org} >
    {children}
  </OrgProvider>;
}
