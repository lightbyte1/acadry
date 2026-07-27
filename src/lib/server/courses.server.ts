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
