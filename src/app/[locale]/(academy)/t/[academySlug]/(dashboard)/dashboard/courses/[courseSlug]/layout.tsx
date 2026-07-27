import AcademyCourseShell from "@/components/academy/courses/AcademyCourseShell";
import { ConnectionError } from "@/components/shared/ConnectionError";
import AcademyCourseProvider from "@/contexts/academy/AcademyCourseContext";
import { getAcademyCourse } from "@/services/academy/courses.service";
import { createServerClient } from "@/supabase/server";
import { notFound } from "next/navigation";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ academySlug: string; courseSlug: string }>;
}) {
  const { academySlug, courseSlug } = await params;

  // In Next.js middleware the subdomain is rewritten to t/[slug],
  // so we can look up the tenant directly from the slug.
  // At this point the user is already authenticated
  // (the parent dashboard layout redirects to sign-in if not).
  const supabase = await createServerClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id")
    .eq("subdomain", academySlug)
    .single();

  if (!tenant) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const result = await getAcademyCourse(
    supabase,
    tenant.id,
    courseSlug,
    user?.id
  );
  console.log(result);

  if (result.status === "not_found") notFound();
  if (result.status === "connection_error") return <ConnectionError />;

  return (
    <AcademyCourseProvider
      course={result.course}
      enrollment={result.enrollment}
      tenantId={tenant.id}
    >
      <AcademyCourseShell>{children}</AcademyCourseShell>
    </AcademyCourseProvider>
  );
}
