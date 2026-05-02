import { Database } from "./supabase.types";

export type SaaSUserProfile =
  Database["public"]["Tables"]["saas_profiles"]["Row"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
