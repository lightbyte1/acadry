"use client";

import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import { Button } from "@/components/ui/button";
import { createClient } from "@/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CoursePublishButton() {
  const { course } = useStudioCourse();
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const isPublished = course.status === "published";
  const nextStatus = isPublished ? "draft" : "published";

  async function handleToggle() {
    setIsPending(true);
    const supabase = createClient();
    await supabase
      .from("courses")
      .update({ status: nextStatus })
      .eq("id", course.id);
    setIsPending(false);
    router.refresh();
  }

  return (
    <Button
      variant={isPublished ? "outline" : "default"}
      size="sm"
      onClick={handleToggle}
      disabled={isPending}
    >
      {isPending
        ? isPublished
          ? "Unpublishing..."
          : "Publishing..."
        : isPublished
          ? "Unpublish"
          : "Publish"}
    </Button>
  );
}
