import { getBunnyManifestUrl, signBunnyUrl } from "@/lib/bunny/bunny-token";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SAAS_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SAAS_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value } }
  );
  const { courseId, lessonId } = await params;
  console.log("COURSE ID: ", courseId, "LESSON ID: ", lessonId);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: lesson, error: lessonError } = await supabase
    .from("lessons")
    .select("id, bunny_video_id, is_published, course_id")
    .eq("id", lessonId)
    .eq("course_id", courseId)
    .single();

  if (lessonError || !lesson || !lesson.is_published) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("status")
    .eq("user_id", user.id)
    .eq("course_id", courseId)
    .eq("status", "active")
    .maybeSingle();

  if (!enrollment) {
    return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
  }

  const manifestUrl = getBunnyManifestUrl(lesson.bunny_video_id);

  console.log(lesson.bunny_video_id, manifestUrl);

  const { url: playbackUrl, expires } = signBunnyUrl({
    url: manifestUrl,
    securityKey: process.env.BUNNY_TOKEN_SECURITY_KEY!,
    expirationTime: 600,
    isDirectory: true,
    pathAllowed: `/${lesson.bunny_video_id}/`,
  });

  console.log(playbackUrl);

  supabase
    .from("video_access_logs")
    .insert({
      user_id: user.id,
      lesson_id: lesson.id,
      ip_address: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      user_agent: req.headers.get("user-agent"),
    })
    .then();

  return NextResponse.json({ playbackUrl, expiresAt: expires });
}
