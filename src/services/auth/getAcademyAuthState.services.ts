import { Database } from "@/types/supabase.types";
import { SupabaseClient } from "@supabase/supabase-js";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
type TenantProfile = Database["public"]["Tables"]["tenant_profiles"]["Row"];
type User = { id: string; email?: string };

type AcademyAuthState =
  | { status: "not_authenticated" }
  | { status: "tenant_not_found" }
  | { status: "needs_onboarding"; user: User; tenant: Tenant }
  | { status: "suspended"; user: User; tenant: Tenant }
  | { status: "ready"; user: User; profile: TenantProfile; tenant: Tenant }
  | { status: "connection_error" };

export async function getAcademyAuthState(
  supabase: SupabaseClient<Database>,
  subdomain: string
): Promise<AcademyAuthState> {
  try {
    const { data: tenant } = await supabase
      .from("tenants")
      .select("*")
      .eq("subdomain", subdomain)
      .eq("status", "active")
      .single();

    if (!tenant) {
      return { status: "tenant_not_found" };
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { status: "not_authenticated" };
    }

    const { data: profile } = await supabase
      .from("tenant_profiles")
      .select("*")
      .eq("user_id", user.id)
      .eq("tenant_id", tenant.id)
      .single();

    if (!profile || !profile.full_name) {
      return { status: "needs_onboarding", user, tenant };
    }

    if (profile.status === "suspended" || profile.status === "banned") {
      return { status: "suspended", user, tenant };
    }

    return { status: "ready", user, profile, tenant };
  } catch {
    return { status: "connection_error" };
  }
}
