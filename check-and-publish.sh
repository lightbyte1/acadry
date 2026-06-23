#!/bin/bash
# check-and-publish.sh
# Polls Bunny until the test video finishes encoding, then prints the
# exact SQL to run in Supabase to create course/lesson/enrollment rows.

LIBRARY_ID="687562"
ACCESS_KEY="abaaf6eb-76aa-4481-b71e97834947-d8df-4773"
VIDEO_GUID="f6a29610-01a4-416e-9f2a-fa46051e418d"

echo "Checking encoding status for video $VIDEO_GUID..."
echo ""

while true; do
  RESPONSE=$(curl -s --request GET \
    --url "https://video.bunnycdn.com/library/${LIBRARY_ID}/videos/${VIDEO_GUID}" \
    --header "AccessKey: ${ACCESS_KEY}" \
    --header "accept: application/json")

  PROGRESS=$(echo "$RESPONSE" | grep -o '"encodeProgress":[0-9]*' | grep -o '[0-9]*$')
  STATUS=$(echo "$RESPONSE" | grep -o '"status":[0-9]*' | grep -o '[0-9]*$')

  echo "encodeProgress: ${PROGRESS}  |  status: ${STATUS}"

  if [ "$PROGRESS" == "100" ]; then
    echo ""
    echo "✅ Encoding finished. Full response:"
    echo "$RESPONSE"
    break
  fi

  echo "Not ready yet, checking again in 10s..."
  sleep 10
done

echo ""
echo "--------------------------------------------------------"
echo "Video is ready. Run this SQL in Supabase SQL Editor:"
echo "--------------------------------------------------------"
echo ""
cat <<SQL
-- 1. Create a test course (replace 8bc833bd-974e-4af5-9397-0b00a5ca0fdf)
insert into courses (tenant_id, title, status)
values ('8bc833bd-974e-4af5-9397-0b00a5ca0fdf', 'Test Course', 'draft')
returning id;

-- 2. Copy the id above into COURSE_ID below, then run:
insert into lessons (course_id, title, bunny_video_id, is_published)
values ('e3fbd131-25f7-4b96-9169-3227d2d09f1b', 'Test Lesson', '${VIDEO_GUID}', true)
returning id;

-- 3. Copy that lesson id too, then run (replace fab042a8-e7d5-4715-8a38-6c4009c444f2):
insert into enrollments (user_id, tenant_id, course_id, status)
values ('fab042a8-e7d5-4715-8a38-6c4009c444f2', '8bc833bd-974e-4af5-9397-0b00a5ca0fdf', 'e3fbd131-25f7-4b96-9169-3227d2d09f1b', 'active');
SQL
echo ""
echo "Then test: /api/courses/{courseId}/lessons/{lessonId}/play-token"