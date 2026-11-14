import AcademyCourseShell from "@/components/academy/courses/AcademyCourseShell";
import { ConnectionError } from "@/components/shared/ConnectionError";
import AcademyCourseProvider from "@/contexts/academy/AcademyCourseContext";
import { getAcademyCourse } from "@/services/academy/courses.service";
import { createServerClient } from "@/supabase/server";

export default async function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ academySlug: string; courseSlug: string }>;
}) {
  const { academySlug, courseSlug } = await params;

  const supabase = await createServerClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id")
    .eq("subdomain", academySlug)
    .maybeSingle();

  if (!tenant) return <div>No Tenant Found</div>;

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

  if (result.status === "not_found") return <div>No Course Found</div>;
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
