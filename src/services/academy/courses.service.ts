import { Database } from "@/types/supabase.types";
import { SupabaseClient } from "@supabase/supabase-js";

type CourseRow = Database["public"]["Tables"]["courses"]["Row"];
type EnrollmentRow = Database["public"]["Tables"]["enrollments"]["Row"];
type InstructorRow = Database["public"]["Tables"]["instructors"]["Row"];

export type CourseLookupResult =
  | { status: "not_found" }
  | { status: "connection_error" }
  | {
      status: "found";
      course: CourseRow;
      enrollment: EnrollmentRow | null;
    };

export async function getAcademyCourse(
  supabase: SupabaseClient<Database>,
  tenantId: string,
  courseSlug: string,
  userId?: string
): Promise<CourseLookupResult> {
  try {
    const { data: course } = await supabase
      .from("courses")
      .select("*")
      .eq("slug", courseSlug)
      .eq("tenant_id", tenantId)
      .single();

    if (!course) {
      console.log(courseSlug);
      return { status: "not_found" };
    }

    let enrollment: EnrollmentRow | null = null;
    if (userId) {
      const { data: enr } = await supabase
        .from("enrollments")
        .select("*")
        .eq("user_id", userId)
        .eq("course_id", course.id)
        .eq("tenant_id", tenantId)
        .maybeSingle();
      enrollment = enr ?? null;
    }

    return { status: "found", course, enrollment };
  } catch {
    return { status: "connection_error" };
  }
}
