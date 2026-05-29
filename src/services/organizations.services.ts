import { Organization, Tenant } from "@/types/index.t";

export type OrganizationWithTenants = {
  org: Organization;
  tenants: Tenant[];
};

export async function getOrganizationWithTenants(
  getOrgById: (id: string) => Promise<Organization | null>,
  getTenantsByOrgId: (id: string) => Promise<Tenant[]>,
  organizationId: string
): Promise<OrganizationWithTenants | null> {
  const organization = await getOrgById(organizationId);

  if (!organization) {
    return null;
  }

  const tenants = await getTenantsByOrgId(organizationId);

  return {
    org: organization,
    tenants: tenants || [],
  };
}
