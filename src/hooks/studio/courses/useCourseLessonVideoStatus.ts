"use client";
import { createClient } from "@/supabase/client";
import { useEffect, useRef, useState } from "react";

export type LessonVideoResourceStatus =
  | "pending"
  | "processing"
  | "ready"
  | "failed";

export interface LessonVideoResource {
  id: string;
  bunny_video_id: string;
  status: LessonVideoResourceStatus;
  duration_seconds: number | null;
  thumbnail_path: string | null;
  error: string | null;
}

/**
 * Live status of a lesson's video resource.
 *
 * The row is minted server-side before upload; the Bunny webhook advances
 * its status. Any tab viewing this lesson sees transitions via Realtime,
 * regardless of which tab started the upload.
 */
export function useCourseLessonVideoStatus(lessonId: string | null): {
  resource: LessonVideoResource | null;
  isLoading: boolean;
} {
  const [resource, setResource] = useState<LessonVideoResource | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!lessonId);
  // Unique per hook instance: multiple consumers (rail + toast) can watch
  // the same lesson, and supabase.channel() returns an existing channel
  // for duplicate names — calling .on() on it after subscribe() throws.
  const channelKeyRef = useRef(
    `lesson-video-resource:${Math.random().toString(36).slice(2)}`
  );

  useEffect(() => {
    if (!lessonId) {
      setResource(null);
      setIsLoading(false);
      return;
    }

    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      const { data } = await supabase
        .from("lesson_video_resources")
        .select(
          "id, bunny_video_id, status, duration_seconds, thumbnail_path, error"
        )
        .eq("lesson_id", lessonId)
        .maybeSingle();

      if (cancelled) return;
      setResource((data as LessonVideoResource) ?? null);
      setIsLoading(false);
    };

    void load();

    const channel = supabase
      .channel(`${channelKeyRef.current}:${lessonId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lesson_video_resources",
          filter: `lesson_id=eq.${lessonId}`,
        },
        (payload) => {
          if (payload.eventType === "DELETE") {
            void load();
            return;
          }
          const next = (payload.new ?? null) as LessonVideoResource | null;
          if (next && Object.keys(next).length > 0) {
            setResource(next);
          } else {
            void load();
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [lessonId]);

  return { resource, isLoading };
}
