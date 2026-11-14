import type {
  CourseFileRow,
  CourseLesson,
  CourseModule,
  FAQRow,
  Instructor,
  ReviewRow,
} from "@/components/academy/courses/types";
import { createClient } from "@/supabase/client";

function formatDuration(seconds: number | null): string {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export async function fetchCoursesByTenantId(tenantId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("courses")
    .select("id, tenant_id, title, status, created_at, description, category, price, thumbnail_url, rate, lessons_count, level, price_currency, slug")
    .eq("tenant_id", tenantId)
    .order("created_at");

  if (error) return console.error("Unexpected error, detailss:", error);

  return data;
}

export async function fetchCourseModules(
  courseId: string,
  userId?: string
): Promise<{
  modules: CourseModule[];
  totalLessons: number;
  completedLessons: number;
}> {
  const supabase = await createClient();

  const [modulesRes, lessonsRes, progressRes] = await Promise.all([
    supabase
      .from("course_modules")
      .select("*")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("*")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
    userId
      ? supabase
          .from("lesson_progress")
          .select("lesson_id, completed, progress_seconds")
          .eq("user_id", userId)
          .in(
            "lesson_id",
            (
              await supabase
                .from("lessons")
                .select("id")
                .eq("course_id", courseId)
            ).data?.map((l) => l.id) ?? []
          )
      : Promise.resolve({ data: [] as { lesson_id: string; completed: boolean | null; progress_seconds: number | null }[], error: null }),
  ]);

  const moduleRows = modulesRes.data ?? [];
  const lessonRows = lessonsRes.data ?? [];
  const progressRows = progressRes.data ?? [];

  const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));
  const modules: CourseModule[] = moduleRows.map((mod) => {
    const lessons: CourseLesson[] = lessonRows
      .filter((l) => l.module_id === mod.id)
      .map((l) => ({
        ...l,
        duration: formatDuration(l.duration_seconds),
        completed: progressMap.get(l.id)?.completed ?? false,
      }));

    const totalSec = lessons.reduce(
      (s, l) => s + (l.duration_seconds ?? 0),
      0
    );

    return {
      ...mod,
      lessons,
      totalDuration: formatDuration(totalSec),
    };
  });

  const totalLessons = lessonRows.length;
  const completedLessons = progressRows.filter((p) => p.completed).length;

  return { modules, totalLessons, completedLessons };
}

export async function fetchCourseInstructor(
  instructorId: string
): Promise<Instructor | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_instructors")
    .select("*, profile:tenant_profiles!fk_course_instructors_tenant_profile(full_name, avatar_url, bio)")
    .eq("id", instructorId)
    .single();

  if (!data) return null;

  const profile = data.profile as { full_name?: string | null; avatar_url?: string | null; bio?: string | null } | null;

  return {
    id: data.id,
    name: profile?.full_name ?? "",
    title: data.role ?? "",
    avatar: profile?.avatar_url ?? undefined,
    bio: profile?.bio ?? "",
    rating: 0,
    students: 0,
    courses: 0,
  };
}

export async function fetchCourseReviews(
  courseId: string
): Promise<{ reviews: ReviewRow[]; rating: number; reviewCount: number }> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_reviews")
    .select("*")
    .eq("course_id", courseId)
    .order("created_at", { ascending: false });

  const reviews: ReviewRow[] = data ?? [];

  const rating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

  return { reviews, rating, reviewCount: reviews.length };
}

export async function fetchCourseFAQs(courseId: string): Promise<FAQRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_faqs")
    .select("*")
    .eq("course_id", courseId)
    .order("sort_order", { ascending: true });

  return data ?? [];
}

export async function fetchCourseFiles(
  courseId: string
): Promise<(CourseFileRow & { lesson?: { title: string } | null })[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("course_files")
    .select("*, lesson:lesson_id(title)")
    .eq("course_id", courseId);

  return data ?? [];
}
