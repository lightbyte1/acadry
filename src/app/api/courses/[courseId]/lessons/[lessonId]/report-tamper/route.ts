import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SAAS_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SAAS_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value } }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const { lessonId } = await params;

  await supabase.from("video_tamper_events").insert({
    user_id: user.id,
    lesson_id: lessonId,
  });

  return NextResponse.json({ ok: true });
}
