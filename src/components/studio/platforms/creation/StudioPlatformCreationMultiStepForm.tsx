"use client";

import { FormContextProvider } from "@/components/shared/auth/FormContext";
import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import PlatformDoneStep from "@/components/studio/platforms/creation/PlatformDoneStep";
import { PlatformNameStep } from "@/components/studio/platforms/creation/PlatformNameStep";
import { PlatformSlugStep } from "@/components/studio/platforms/creation/PlatformSlugStep";
import { PlatformSubjectStep } from "@/components/studio/platforms/creation/PlatformSubjectStep";
import MultistepProvider from "@/contexts/shared/MultistepContext";
import {
  CreateTenantFormData,
  useCreateTenantSchema,
} from "@/schemas/studio/create-tenant.schema";
import type { Database } from "@/types/supabase.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { redirect } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

export default function StudioPlatformCreationMultiStepForm({
  orgId,
}: {
  orgId: string;
}) {
  const schema = useCreateTenantSchema();
  const [createdTenant, setCreatedTenant] = useState<TenantRow | null>(null);

  if (!orgId) redirect("/dashboard/orgs");

  const form = useForm<CreateTenantFormData>({
    resolver: zodResolver(schema) as any,
    mode: "onChange",
    defaultValues: { name: "", slug: "" },
  });

  const steps = [
    <PlatformNameStep key="name" />,
    <PlatformSlugStep key="slug" />,
    <PlatformSubjectStep
      key="subject"
      orgId={orgId}
      onSuccess={setCreatedTenant}
    />,
    <PlatformDoneStep key="done" tenant={createdTenant} />,
  ];

  return (
    <CenterlizedPage>
      <FormContextProvider form={form}>
        <MultistepProvider
          className="w-full"
          steps={steps}
          enableValidation={false}
          animated
        />
      </FormContextProvider>
    </CenterlizedPage>
  );
}
