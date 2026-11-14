import { getBunnyManifestUrl, signBunnyUrl } from "@/lib/bunny/bunny-token";
import { createAdminClient } from "@/supabase/admin";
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
  console.log("[play-token] courseId:", courseId, "lessonId:", lessonId);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  console.log("[play-token] authError:", authError, "userId:", user?.id);
  if (authError || !user) {
    console.log("[play-token] aborting — not authenticated");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: canPlay, error: accessError } = await supabase.rpc(
    "can_access_lesson_content",
    { p_lesson_id: lessonId }
  );
  console.log("[play-token] canPlay:", canPlay, "accessError:", accessError);

  if (accessError) {
    console.log("[play-token] aborting — access RPC error");
    return NextResponse.json(
      { error: "Unable to verify lesson access" },
      { status: 500 }
    );
  }

  if (!canPlay) {
    console.log("[play-token] aborting — no access");
    return NextResponse.json(
      { error: "You do not have access to this lesson" },
      { status: 403 }
    );
  }

  const admin = await createAdminClient();
  const { data: lesson, error: lessonError } = await admin
    .from("lessons")
    .select("id, course_id")
    .eq("id", lessonId)
    .maybeSingle();
  console.log("[play-token] lesson:", lesson, "lessonError:", lessonError);

  if (lessonError || !lesson || lesson.course_id !== courseId) {
    console.log(
      "[play-token] aborting — lesson not found or mismatched course"
    );
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const { data: source, error: sourceError } = await admin
    .from("lesson_video_resources")
    .select("bunny_video_id, status")
    .eq("lesson_id", lessonId)
    .eq("status", "ready")
    .maybeSingle();
  console.log("[play-token] source:", source, "sourceError:", sourceError);

  if (sourceError || !source) {
    console.log("[play-token] aborting — video not ready");
    return NextResponse.json(
      { error: "Video is not available" },
      { status: 404 }
    );
  }

  const manifestUrl = getBunnyManifestUrl(source.bunny_video_id);
  console.log("[play-token] manifestUrl:", manifestUrl);

  const { url: playbackUrl, expires } = signBunnyUrl({
    url: manifestUrl,
    securityKey: process.env.BUNNY_TOKEN_SECURITY_KEY!,
    expirationTime: 600,
    isDirectory: true,
    pathAllowed: `/${source.bunny_video_id}/`,
  });
  console.log("[play-token] playbackUrl:", playbackUrl, "expires:", expires);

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
