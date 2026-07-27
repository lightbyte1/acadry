import StudioPlatformCreationMultiStepForm from "@/components/studio/platforms/creation/StudioPlatformCreationMultiStepForm";
import { createServerClient } from "@/supabase/server";
import { redirect } from "next/navigation";

export default async function PlatformCreationPage({
  searchParams,
}: {
  searchParams: Promise<{ orgId?: string }>;
}) {
  const { orgId } = await searchParams;
  console.log(orgId);

  if (!orgId) {
    redirect("/dashboard/orgs");
  }

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("id")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    redirect("/dashboard/orgs");
  }
  return <StudioPlatformCreationMultiStepForm orgId={orgId} />;
}
