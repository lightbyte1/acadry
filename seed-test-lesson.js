// seed-test-lesson.js
// One-off script: uploads a local video file to Bunny, then writes a
// matching courses + lessons row in Supabase so you can test the real
// /play-token -> SecurePlayer flow end to end. Not meant to be kept —
// throwaway scaffolding while the real instructor upload UI is built later.
//
// Usage: node seed-test-lesson.js ./my-test-video.mp4

const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");
const ws = require("ws");

const BUNNY_LIBRARY_ID = process.env.BUNNY_LIBRARY_ID;
const BUNNY_API_KEY = process.env.BUNNY_API_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SAAS_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SAAS_SUPABASE_SERVICE_ROLE_KEY;

const TENANT_ID = "8bc833bd-974e-4af5-9397-0b00a5ca0fdf";
const TEST_USER_ID = "fab042a8-e7d5-4715-8a38-6c4009c444f2";
// ─────────────────────────────────────────────────────────────────────────

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("Usage: node seed-test-lesson.js ./video.mp4");
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    realtime: { transport: ws },
  });

  // 1. Create the video object in Bunny
  console.log("Creating video in Bunny...");
  const createRes = await fetch(
    `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos`,
    {
      method: "POST",
      headers: {
        AccessKey: BUNNY_API_KEY,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: "Test lesson video" }),
    }
  );
  if (!createRes.ok) {
    console.error("Failed to create video:", await createRes.text());
    process.exit(1);
  }
  const { guid: bunnyVideoId } = await createRes.json();
  console.log("Created Bunny video:", bunnyVideoId);

  // 2. Upload the raw file bytes
  // NOTE: this direct PUT has no resume support — per Bunny's docs, files over 2GB
  // or unstable connections should use TUS resumable uploads instead. Fine for a
  // quick test clip; the real upload UI later should switch to TUS for real lesson
  // videos, which can be long and large.
  console.log("Uploading file bytes...");
  const fileBuffer = fs.readFileSync(filePath);
  const uploadRes = await fetch(
    `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${bunnyVideoId}`,
    {
      method: "PUT",
      headers: {
        AccessKey: BUNNY_API_KEY,
        Accept: "application/json",
        "Content-Type": "application/octet-stream",
      },
      body: fileBuffer,
    }
  );
  if (!uploadRes.ok) {
    console.error("Upload failed:", await uploadRes.text());
    process.exit(1);
  }
  console.log(
    "Upload complete. Bunny is now encoding — this can take a minute or two."
  );

  // 3. Create a test course
  const { data: course, error: courseErr } = await supabase
    .from("courses")
    .insert({ tenant_id: TENANT_ID, title: "Test Course", status: "draft" })
    .select()
    .single();
  if (courseErr) {
    console.error("Failed to create course:", courseErr);
    process.exit(1);
  }
  console.log("Created course:", course.id);

  // 4. Create the lesson row, pointing at the Bunny video.
  // is_published stays false until you've confirmed encoding finished in
  // the Bunny dashboard — flip it manually for now (no webhook yet).
  const { data: lesson, error: lessonErr } = await supabase
    .from("lessons")
    .insert({
      course_id: course.id,
      title: "Test Lesson",
      bunny_video_id: bunnyVideoId,
      is_published: false,
    })
    .select()
    .single();
  if (lessonErr) {
    console.error("Failed to create lesson:", lessonErr);
    process.exit(1);
  }
  console.log("Created lesson:", lesson.id);

  // 5. Auto-enroll yourself so /play-token actually authorizes you
  if (TEST_USER_ID && TEST_USER_ID !== "PASTE_YOUR_OWN_AUTH_USER_ID_HERE") {
    const { error: enrollErr } = await supabase.from("enrollments").insert({
      user_id: TEST_USER_ID,
      tenant_id: TENANT_ID,
      course_id: course.id,
      status: "active",
    });
    if (enrollErr)
      console.error("Enrollment failed (continuing anyway):", enrollErr);
    else console.log("Enrolled test user.");
  }

  console.log("\n--- DONE ---");
  console.log("courseId:", course.id);
  console.log("lessonId:", lesson.id);
  console.log(
    "\nNext: wait ~1-2 min for Bunny to finish encoding, check status in"
  );
  console.log(
    "the dashboard, then manually flip lessons.is_published to true,"
  );
  console.log(
    "then test /api/courses/" +
      course.id +
      "/lessons/" +
      lesson.id +
      "/play-token"
  );
}

main();
