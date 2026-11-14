import {
  CourseLessonVideoUploadError,
  createCourseLessonVideoUpload,
} from "@/lib/server/courses/courseLessonVideoUpload.server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  const { courseId, lessonId } = await params;

  let filename: string | undefined;
  try {
    const body = (await req.json()) as { filename?: string };
    filename = body?.filename;
  } catch {
    filename = undefined;
  }

  try {
    const credentials = await createCourseLessonVideoUpload({
      courseId,
      lessonId,
      filename,
    });
    return NextResponse.json(credentials);
  } catch (err) {
    if (err instanceof CourseLessonVideoUploadError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[video-upload-credentials] unexpected error:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
