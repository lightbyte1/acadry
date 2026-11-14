import { createHash } from "node:crypto";

import { createServerClient } from "@/supabase/server";

const BUNNY_CREATE_VIDEO_URL = "https://video.bunnycdn.com/library";
const TUS_EXPIRY_SECONDS = 24 * 60 * 60;

export class CourseLessonVideoUploadError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "CourseLessonVideoUploadError";
    this.status = status;
  }
}

export interface CourseLessonVideoUploadCredentials {
  resourceId: string;
  bunnyVideoId: string;
  libraryId: string;
  authorizationSignature: string;
  authorizationExpire: number;
}

interface BunnyCreateVideoResponse {
  guid?: string;
}

async function createBunnyVideo(
  libraryId: string,
  apiKey: string,
  title: string
): Promise<string> {
  const res = await fetch(`${BUNNY_CREATE_VIDEO_URL}/${libraryId}/videos`, {
    method: "POST",
    headers: {
      AccessKey: apiKey,
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) {
    throw new CourseLessonVideoUploadError(
      "Failed to create video in Bunny Stream",
      502
    );
  }

  const video = (await res.json()) as BunnyCreateVideoResponse;
  if (!video.guid) {
    throw new CourseLessonVideoUploadError(
      "Unexpected response from Bunny Stream",
      502
    );
  }

  return video.guid;
}

export async function createCourseLessonVideoUpload({
  courseId,
  lessonId,
  filename,
}: {
  courseId: string;
  lessonId: string;
  filename?: string;
}): Promise<CourseLessonVideoUploadCredentials> {
  const supabase = await createServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new CourseLessonVideoUploadError("Not authenticated", 401);
  }

  const { data: isStaff } = await supabase.rpc("is_course_staff", {
    p_course_id: courseId,
  });
  if (!isStaff) {
    throw new CourseLessonVideoUploadError("Not allowed", 403);
  }

  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, title")
    .eq("id", lessonId)
    .eq("course_id", courseId)
    .maybeSingle();
  if (!lesson) {
    throw new CourseLessonVideoUploadError("Lesson not found", 404);
  }

  const libraryId = process.env.BUNNY_LIBRARY_ID;
  const apiKey = process.env.BUNNY_API_KEY;
  if (!libraryId || !apiKey) {
    throw new CourseLessonVideoUploadError(
      "Bunny Stream is not configured",
      500
    );
  }

  const bunnyVideoId = await createBunnyVideo(
    libraryId,
    apiKey,
    filename || lesson.title || "Untitled lesson"
  );

  const now = new Date().toISOString();
  const { data: existing } = await supabase
    .from("lesson_video_resources")
    .select("id, bunny_video_id")
    .eq("lesson_id", lessonId)
    .maybeSingle();

  let resourceId: string;

  if (existing) {
    const { data, error } = await supabase
      .from("lesson_video_resources")
      .update({
        bunny_video_id: bunnyVideoId,
        status: "pending",
        error: null,
        thumbnail_path: null,
        superseded_bunny_video_id: existing.bunny_video_id,
        updated_at: now,
      })
      .eq("id", existing.id)
      .select("id")
      .single();
    if (error || !data) {
      throw new CourseLessonVideoUploadError(
        "Failed to update video resource",
        500
      );
    }
    resourceId = data.id;
  } else {
    const { data, error } = await supabase
      .from("lesson_video_resources")
      .insert({
        lesson_id: lessonId,
        bunny_video_id: bunnyVideoId,
        status: "pending",
      })
      .select("id")
      .single();
    if (error || !data) {
      throw new CourseLessonVideoUploadError(
        "Failed to create video resource",
        500
      );
    }
    resourceId = data.id;
  }

  const authorizationExpire = Math.floor(Date.now() / 1000) + TUS_EXPIRY_SECONDS;
  const authorizationSignature = createHash("sha256")
    .update(`${libraryId}${apiKey}${authorizationExpire}${bunnyVideoId}`)
    .digest("hex");

  return {
    resourceId,
    bunnyVideoId,
    libraryId,
    authorizationSignature,
    authorizationExpire,
  };
}
