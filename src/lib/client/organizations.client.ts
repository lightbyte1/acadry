import { createClient } from "@/supabase/client";
import { Organization } from "@/types/index.t";

export async function fetchUserOrganizations(
  userId: string
): Promise<Organization[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("owner_id", userId)
    .order("name", { ascending: true });

  console.log(data);

  if (error || !data) {
    return [];
  }

  return data;
}
