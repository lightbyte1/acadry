import TenantLayout from "@/components/academy/layouts/AcademyLayout";

import React from "react";

export default async function TenantRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TenantLayout>{children}</TenantLayout>;
}
