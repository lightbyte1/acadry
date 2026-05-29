"use client";

import { FormContextProvider } from "@/components/auth/FormContext";
import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import PlatformDoneStep from "@/components/tenant/platforms/creation/PlatformDoneStep";
import { PlatformNameStep } from "@/components/tenant/platforms/creation/PlatformNameStep";
import { PlatformSlugStep } from "@/components/tenant/platforms/creation/PlatformSlugStep";
import { PlatformSubjectStep } from "@/components/tenant/platforms/creation/PlatformSubjectStep";
import MultistepProvider from "@/contexts/shared/MultistepContext";
import {
  CreateTenantFormData,
  useCreateTenantSchema,
} from "@/schemas/tenants/create-tenant.schema";
import type { Database } from "@/types/supabase.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

export default function PlatformCreationPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const schema = useCreateTenantSchema();
  const [createdTenant, setCreatedTenant] = useState<TenantRow | null>(null);

  const form = useForm<CreateTenantFormData>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { name: "", slug: "", subject: "" },
  });

  const steps = [
    <PlatformNameStep key="name" />,
    <PlatformSlugStep key="slug" />,
    <PlatformSubjectStep
      key="subject"
      orgId={orgId}
      onSuccess={setCreatedTenant}
    />,
    <PlatformDoneStep key="done" orgId={orgId} tenant={createdTenant} />,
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
