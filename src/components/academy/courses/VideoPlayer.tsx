"use client";

import { Button } from "@/components/ui/button";
import { CourseLessonSecurePlayer as SecurePlayer } from "@/components/shared/video/CourseLessonSecurePlayer";
import { Lock, Play } from "lucide-react";

const GRADIENT = "bg-gradient-to-tl from-[#e05a5a] via-[#a855f7] to-[#3b82f6]";

interface CourseVideoPlayerProps {
  enrolled: boolean;
  courseId?: string; // required when enrolled — drives the secure player URL
  lessonId?: string; // required when enrolled — drives the secure player
  watermarkLabel?: string; // e.g. student's phone number — required when enrolled
  isPreview?: boolean;
  price: number;
  onEnroll?: () => void;
}

export default function CourseVideoPlayer({
  enrolled,
  courseId,
  lessonId,
  watermarkLabel,
  isPreview,
  price,
  onEnroll = () => {},
}: CourseVideoPlayerProps) {
  // ── Enrolled: full secure player, token-gated, watermarked ─────────────
  if (enrolled) {
    if (!courseId || !lessonId || !watermarkLabel) {
      // Defensive: an enrolled view without these props is a wiring bug
      // upstream, not something to silently fall back from.
      return (
        <div className="bg-accent flex aspect-video w-full items-center justify-center rounded-2xl text-sm text-red-600">
          Missing courseId/lessonId/watermarkLabel for enrolled player.
        </div>
      );
    }
    return (
      <div className="bg-accent w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-video w-full">
          <SecurePlayer
            courseId={courseId}
            lessonId={lessonId}
            watermarkLabel={watermarkLabel}
          />
        </div>
      </div>
    );
  }

  // ── Not enrolled + has preview trailer: plain, unprotected playback ────
  if (isPreview) {
    if (!courseId || !lessonId) {
      return (
        <div className="bg-accent flex aspect-video w-full items-center justify-center rounded-2xl">
          <p className="text-muted-foreground text-sm">
            Preview is not available.
          </p>
        </div>
      );
    }

    return (
      <div className="bg-accent relative w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-video w-full">
          <SecurePlayer courseId={courseId} lessonId={lessonId} />
        </div>
        {/* Floating CTA — top-right corner */}
        <div className="bg-card/95 absolute top-4 right-4 flex flex-col gap-2 rounded-xl p-3 shadow-lg backdrop-blur-sm">
          <p className="text-muted-foreground text-xs">Full course</p>
          <p className="text-lg leading-none font-bold">{price}</p>
          <Button onClick={onEnroll} size="sm" className="rounded-full text-xs">
            Enroll Now
          </Button>
        </div>
      </div>
    );
  }

  // ── Not enrolled + no preview: gradient lock overlay ────────────────────
  return (
    <div
      className={`${GRADIENT} bg-accent relative aspect-video w-full overflow-hidden rounded-2xl`}
    >
      {/* Frosted center panel */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <div className="bg-background/20 flex size-16 items-center justify-center rounded-full backdrop-blur-sm">
          <Lock className="size-7 text-white" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-white">
            Enroll to watch this course
          </p>
          <p className="text-sm text-white/70">
            Get full access to all lessons and materials
          </p>
          <Button
            onClick={onEnroll}
            variant="secondary"
            className="mt-1 rounded-full px-8 font-semibold"
          >
            Enroll — {price}
          </Button>
        </div>
      </div>

      {/* Play icon hint — background decoration */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10">
        <Play className="size-32 text-white" />
      </div>
    </div>
  );
}
