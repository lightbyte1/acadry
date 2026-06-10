import AcademyLayout from "@/components/academy/layouts/AcademyLayout";
import AcademyProvider from "@/contexts/academy/AcademyContext";
import { createServerClient } from "@/supabase/server";
import { getAcademyAuthState } from "@/services/auth/getAcademyAuthState.services";
import { notFound, redirect } from "next/navigation";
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
  const state = await getAcademyAuthState(supabase, academySlug);

  switch (state.status) {
    case "tenant_not_found":
      notFound();
    case "not_authenticated":
      redirect(`/t/${academySlug}/sign-in`);
    case "needs_onboarding":
      redirect(`/t/${academySlug}/onboarding`);
    case "suspended":
      redirect(`/t/${academySlug}/suspended`);
    case "ready":
      return (
        <AcademyProvider user={state.user} tenant={state.tenant} profile={state.profile}>
          <AcademyLayout>{children}</AcademyLayout>
        </AcademyProvider>
      );
  }
}
