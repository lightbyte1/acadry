import Heading from "@/components/shared/Heading";
import { getInitialAuthState } from "@/lib/server/auth/getInitialAuthState";

export default async function TenantPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;
  const { profile } = await getInitialAuthState();

  return (
    <div>
      <Heading
        title={`Welcome back ${profile?.full_name}!`}
        description="Here’s a quick overview of your platform and latest activity."
        size="sm"
      />
    </div>
  );
}
