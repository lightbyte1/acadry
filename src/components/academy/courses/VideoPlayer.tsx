"use client";

import { Button } from "@/components/ui/button";
import Hls from "hls.js";
import { Lock, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const GRADIENT = "bg-gradient-to-tl from-[#e05a5a] via-[#a855f7] to-[#3b82f6]";

interface CourseVideoPlayerProps {
  enrolled: boolean;
  courseId?: string; // required when enrolled — drives the secure player URL
  lessonId?: string; // required when enrolled — drives the secure player
  watermarkLabel?: string; // e.g. student's phone number — required when enrolled
  previewVideoUrl?: string; // plain, unprotected preview/trailer clip
  price: string;
  onEnroll?: () => void;
}

interface SecureWatermarkProps {
  label: string;
  onTamperDetected: () => void;
}

/**
 * Secure, token-gated HLS player for enrolled students.
 * Fetches a fresh signed manifest URL from /api/lessons/[lessonId]/play-token,
 * streams it via hls.js, silently refreshes the token before it expires,
 * and renders a canvas watermark with tamper detection on top.
 */
function SecurePlayer({
  courseId,
  lessonId,
  watermarkLabel,
}: {
  courseId: string;
  lessonId: string;
  watermarkLabel: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tampered, setTampered] = useState(false);

  async function fetchAndLoad() {
    const res = await fetch(
      `/api/courses/${courseId}/lessons/${lessonId}/play-token`
    );
    if (!res.ok) {
      setError("You don't have access to this lesson.");
      return null;
    }
    return res.json() as Promise<{ playbackUrl: string; expiresAt: number }>;
  }

  useEffect(() => {
    let refreshTimer: NodeJS.Timeout;

    async function init() {
      const result = await fetchAndLoad();
      if (!result || !videoRef.current) return;

      if (Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(result.playbackUrl);
        hls.attachMedia(videoRef.current);
      } else if (
        videoRef.current.canPlayType("application/vnd.apple.mpegurl")
      ) {
        videoRef.current.src = result.playbackUrl;
      }

      const msUntilRefresh =
        (result.expiresAt - Math.floor(Date.now() / 1000) - 60) * 1000;
      refreshTimer = setTimeout(refreshToken, Math.max(msUntilRefresh, 5000));
    }

    async function refreshToken() {
      const result = await fetchAndLoad();
      if (!result || !hlsRef.current) return;
      hlsRef.current.loadSource(result.playbackUrl);
      const msUntilRefresh =
        (result.expiresAt - Math.floor(Date.now() / 1000) - 60) * 1000;
      refreshTimer = setTimeout(refreshToken, Math.max(msUntilRefresh, 5000));
    }

    init();
    return () => {
      clearTimeout(refreshTimer);
      hlsRef.current?.destroy();
    };
  }, [courseId, lessonId]);

  // Tamper response: if the watermark layer gets ripped out of the DOM,
  // stop serving video rather than silently let an unwatermarked stream play.
  function handleTamper() {
    if (tampered) return; // only react once
    setTampered(true);
    videoRef.current?.pause();
    hlsRef.current?.destroy();

    // best-effort: tell the backend this session looked tampered with,
    // so it shows up in video_access_logs / abuse detection.
    fetch(`/api/courses/${courseId}/lessons/${lessonId}/report-tamper`, {
      method: "POST",
    }).catch(() => {});
  }

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black p-6 text-center text-white">
        {error}
      </div>
    );
  }

  if (tampered) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black p-6 text-center text-white">
        Playback stopped — protected content detected an unauthorized
        modification to this player. Reload the page to continue watching.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        // src={
        //   "https://vz-b5297123-f52.b-cdn.net/bcdn_token=EFdCBj_vsVjt0VQ7h5PUyW0cT8l7VxSx5_ZPbvvlCec&token_path=%2Ff6a29610-01a4-416e-9f2a-fa46051e418d%2F&expires=3564316514/f6a29610-01a4-416e-9f2a-fa46051e418d/playlist.m3u8"
        // }
        controls
        className="h-full w-full object-cover"
        onContextMenu={(e) => e.preventDefault()}
      />
      <SecureWatermark label={watermarkLabel} onTamperDetected={handleTamper} />
    </div>
  );
}

/**
 * Plain, unprotected player for free preview/trailer clips.
 * Intentionally has NO token, NO watermark, NO hls.js — preview content
 * is meant to be freely viewable, so there's nothing to protect here.
 */
function PreviewPlayer({ url }: { url: string }) {
  return (
    <video
      className="h-full w-full object-cover"
      controls
      src={url}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}

export default function CourseVideoPlayer({
  enrolled,
  courseId,
  lessonId,
  watermarkLabel,
  previewVideoUrl,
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
  if (previewVideoUrl) {
    return (
      <div className="bg-accent relative w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-video w-full">
          <PreviewPlayer url={previewVideoUrl} />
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

function SecureWatermark({ label, onTamperDetected }: SecureWatermarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  // Draw loop: redraws the label at a slowly drifting position.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = { x: 0.1, y: 0.1 };
    const velocity = { x: 0.0006, y: 0.0004 };
    let lastFrame = 0;

    function resize() {
      if (!canvas || !canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function draw(timestamp: number) {
      if (!canvas || !ctx) return;
      // throttle to ~10fps — plenty smooth for a slowly drifting watermark,
      // far cheaper than redrawing at full video framerate
      if (timestamp - lastFrame > 100) {
        lastFrame = timestamp;

        // bounce the position around gently so a single static crop can't remove it
        pos.x += velocity.x;
        pos.y += velocity.y;
        if (pos.x <= 0 || pos.x >= 0.8) velocity.x *= -1;
        if (pos.y <= 0 || pos.y >= 0.85) velocity.y *= -1;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = `${Math.max(12, canvas.width * 0.018)}px monospace`;
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 3;
        ctx.fillText(label, pos.x * canvas.width, pos.y * canvas.height + 20);

        // second faint copy, diagonally repeated, so cropping one corner
        // doesn't remove it entirely
        ctx.globalAlpha = 0.18;
        ctx.fillText(
          label,
          ((pos.x + 0.45) % 0.9) * canvas.width,
          ((pos.y + 0.45) % 0.9) * canvas.height + 20
        );
        ctx.globalAlpha = 1;
      }
      rafRef.current = requestAnimationFrame(draw);
    }
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [label]);

  // Tamper detection: if the container is removed from the DOM, hidden,
  // or its size is zeroed out, fire onTamperDetected so the parent player
  // can pause playback / force re-auth / log the event.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new MutationObserver(() => {
      const stillInDom = document.body.contains(container);
      const style = stillInDom ? window.getComputedStyle(container) : null;
      const hidden =
        !stillInDom ||
        style?.display === "none" ||
        style?.visibility === "hidden" ||
        parseFloat(style?.opacity || "1") < 0.05;

      if (hidden) {
        onTamperDetected();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });

    // Also poll as a cheap fallback in case MutationObserver misses something
    // (e.g. a style change that doesn't trigger an attribute mutation record
    // in some edge case, or canvas context being silently no-op'd)
    const interval = setInterval(() => {
      if (!document.body.contains(container)) {
        onTamperDetected();
      }
    }, 3000);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, [onTamperDetected]);

  return (
    <div
      ref={containerRef}
      data-watermark-guard="true"
      className="pointer-events-none absolute inset-0"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
