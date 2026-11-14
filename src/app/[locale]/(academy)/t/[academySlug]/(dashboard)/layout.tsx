import AcademyLayout from "@/components/academy/layouts/AcademyLayout";
import { ConnectionError } from "@/components/shared/ConnectionError";
import AcademyProvider from "@/contexts/academy/AcademyContext";
import { getAcademyAuthState } from "@/services/auth/getAcademyAuthState.services";
import { createServerClient } from "@/supabase/server";
import { redirect } from "next/navigation";
import React from "react";

export default async function AcademyRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ academySlug: string }>;
}) {
  const { academySlug } = await params;
  const supabase = await createServerClient();
  let state: Awaited<ReturnType<typeof getAcademyAuthState>>;
  try {
    state = await getAcademyAuthState(supabase, academySlug);
  } catch {
    return (
      <AcademyLayout>
        <ConnectionError />
      </AcademyLayout>
    );
  }

  if (state.status === "connection_error") {
    return (
      <AcademyLayout>
        <ConnectionError />
      </AcademyLayout>
    );
  }

  switch (state.status) {
    case "tenant_not_found":
      <div>Tenant not found.</div>;
    case "not_authenticated":
      redirect(`/t/${academySlug}/sign-in`);
    case "needs_onboarding":
      redirect(`/t/${academySlug}/onboarding`);
    case "suspended":
      redirect(`/t/${academySlug}/suspended`);
    case "ready":
      return (
        <AcademyProvider
          user={state.user}
          tenant={state.tenant}
          profile={state.profile}
        >
          <AcademyLayout>{children}</AcademyLayout>
        </AcademyProvider>
      );
  }
}
