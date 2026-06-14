"use client";

import { Button } from "@/components/ui/button";
import { Lock, Play } from "lucide-react";

const GRADIENT = "bg-gradient-to-tl from-[#e05a5a] via-[#a855f7] to-[#3b82f6]";

interface CourseVideoPlayerProps {
  enrolled: boolean;
  previewVideoUrl?: string;
  price: string;
  onEnroll: () => void;
}

const YOUTUBE_RE =
  /(?:youtube(?:-nocookie)?\..+?(?:v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(YOUTUBE_RE);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

function VideoPlayer({ url }: { url?: string }) {
  const embedUrl = url ? getYouTubeEmbedUrl(url) : null;

  if (embedUrl) {
    return (
      <iframe
        className="h-full w-full"
        src={embedUrl}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return <video className="h-full w-full object-cover" controls src={url} />;
}

export default function CourseVideoPlayer({
  enrolled,
  previewVideoUrl,
  price,
  onEnroll,
}: CourseVideoPlayerProps) {
  // ── Enrolled: full player ────────────────────────────────────────────────
  if (enrolled) {
    return (
      <div className="bg-muted w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-video w-full">
          <VideoPlayer url={previewVideoUrl} />
        </div>
      </div>
    );
  }

  // ── Not enrolled + has preview trailer ──────────────────────────────────
  if (previewVideoUrl) {
    return (
      <div className="relative w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-video w-full">
          <VideoPlayer url={previewVideoUrl} />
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
      className={`${GRADIENT} relative aspect-video w-full overflow-hidden rounded-2xl`}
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
        </div>
        <Button
          onClick={onEnroll}
          variant="secondary"
          className="mt-1 rounded-full px-8 font-semibold"
        >
          Enroll — {price}
        </Button>
      </div>

      {/* Play icon hint — background decoration */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10">
        <Play className="size-32 text-white" />
      </div>
    </div>
  );
}
