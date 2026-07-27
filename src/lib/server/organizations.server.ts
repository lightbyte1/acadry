"use server";

import { createServerClient } from "@/supabase/server";
import { Organization } from "@/types/index.t";
import {
  getOrganizationWithTenants as getOrganizationWithTenantsService,
  type OrganizationWithTenants,
} from "@/services/organizations.services";
import { getTenantsByOrganizationId } from "./tenants.server";

export async function getUserOrganizations(
  userId: string
): Promise<Organization[]> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("owner_id", userId)
    .order("name", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function getOrganizationById(
  organizationId: string
): Promise<Organization | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", organizationId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function getOrganizationBySlug(
  slug: string
): Promise<Organization | null> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function getOrganizationWithTenants(
  organizationId: string
): Promise<OrganizationWithTenants | null> {
  return getOrganizationWithTenantsService(
    getOrganizationById,
    getTenantsByOrganizationId,
    organizationId
  );
}
