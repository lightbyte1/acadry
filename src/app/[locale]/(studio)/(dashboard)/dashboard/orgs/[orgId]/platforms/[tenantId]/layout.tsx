import { TenantProvider } from "@/contexts/dashboard/TenantContext";
import { getTenantById } from "@/lib/server/tenants.server";
import { redirect } from "next/navigation";
import React from "react";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;

  const tenant = await getTenantById(tenantId);

  if (!tenant) {
    redirect("/dashboard");
  }

  return (
    <TenantProvider tenant={tenant}>
      <div className="container-7xl py-12">{children}</div>
    </TenantProvider>
  );
}
