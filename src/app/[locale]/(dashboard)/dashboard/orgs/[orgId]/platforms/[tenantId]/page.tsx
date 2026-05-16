export default async function TenantPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Tenant Overview</h1>
      <p className="text-muted-foreground">Tenant ID: {tenantId}</p>
    </div>
  );
}
