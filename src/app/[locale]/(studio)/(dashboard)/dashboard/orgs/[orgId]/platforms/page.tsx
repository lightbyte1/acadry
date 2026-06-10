import TenantsShow from "@/components/studio/organizations/OrgTenantsShow";

export default async function PlatformsPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;

  return (
    <div className="container-7xl flex flex-col gap-6 py-12">
      <h3>Your Platforms</h3>
      <TenantsShow orgId={orgId} />
    </div>
  );
}
