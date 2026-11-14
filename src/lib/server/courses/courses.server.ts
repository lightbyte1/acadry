import { createServerClient } from "@/supabase/server";
import { cache } from "react";

export const getCourseBySlug = cache(async (courseSlug: string) => {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", courseSlug)
    .order("created_at")
    .single();

  if (error) return console.error("Unexpected error, detailss:", error);

  return data;
});

export const getCourseModuleCount = cache(async (courseId: string) => {
  const supabase = await createServerClient();
  const { count } = await supabase
    .from("course_modules")
    .select("*", { count: "exact", head: true })
    .eq("course_id", courseId);
  return count ?? 0;
});

export const getCourseLessonCount = cache(async (courseId: string) => {
  const supabase = await createServerClient();
  const { count } = await supabase
    .from("lessons")
    .select("*", { count: "exact", head: true })
    .eq("course_id", courseId);
  return count ?? 0;
});

export const getCourseEnrollmentCount = cache(async (courseId: string) => {
  const supabase = await createServerClient();
  const { count } = await supabase
    .from("enrollments")
    .select("*", { count: "exact", head: true })
    .eq("course_id", courseId);
  return count ?? 0;
});

export const getCourseEnrollmentTimeline = cache(
  async (
    courseId: string
  ): Promise<{ date: string; enrollments: number }[]> => {
    const supabase = await createServerClient();

    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("created_at")
      .eq("course_id", courseId)
      .not("created_at", "is", null)
      .order("created_at", { ascending: true });

    if (!enrollments || enrollments.length === 0) return [];

    const dailyCounts = new Map<string, number>();
    let runningTotal = 0;

    for (const enrollment of enrollments) {
      const date = new Date(enrollment.created_at!).toISOString().split("T")[0];
      runningTotal++;
      dailyCounts.set(date, runningTotal);
    }

    return Array.from(dailyCounts.entries()).map(([date, enrollments]) => ({
      date,
      enrollments,
    }));
  }
);

export const getCoursePublishedLessonCount = cache(async (courseId: string) => {
  const supabase = await createServerClient();
  const { count } = await supabase
    .from("lessons")
    .select("*", { count: "exact", head: true })
    .eq("course_id", courseId)
    .eq("is_published", true);
  return count ?? 0;
});

export interface CourseRecentActivityItem {
  id: string;
  type: "enrollment";
  user: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  };
  timestamp: string | null;
}

export const getCourseRecentActivity = cache(
  async (courseId: string): Promise<CourseRecentActivityItem[]> => {
    const supabase = await createServerClient();

    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("id, created_at, user_id")
      .eq("course_id", courseId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!enrollments || enrollments.length === 0) return [];

    const userIds = [...new Set(enrollments.map((e) => e.user_id))];

    const { data: profiles } = await supabase
      .from("saas_profiles")
      .select("id, full_name, avatar_url")
      .in("id", userIds);

    const profileMap = new Map(
      profiles?.map((p) => [p.id, p]) ?? []
    );

    return enrollments.map((e) => ({
      id: e.id,
      type: "enrollment" as const,
      user: {
        id: e.user_id,
        full_name: profileMap.get(e.user_id)?.full_name ?? "Unknown",
        avatar_url: profileMap.get(e.user_id)?.avatar_url ?? null,
      },
      timestamp: e.created_at,
    }));
  }
);
