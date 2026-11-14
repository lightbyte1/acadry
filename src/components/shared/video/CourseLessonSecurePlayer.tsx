"use client";

import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";

export interface SecurePlayerCaption {
  /** Bunny caption code (e.g. "en", "ar"). */
  srclang: string;
  label: string;
  /** Bunny caption version; used to bust caches on re-upload. */
  version?: number;
}

interface SecurePlayerProps {
  courseId: string;
  lessonId: string;
  watermarkLabel?: string;
  /** Bunny video id, needed to build caption track URLs. */
  bunnyVideoId?: string | null;
  captions?: SecurePlayerCaption[];
}

/**
 * Caption URL on the pull-zone CDN. Requires the CDN to serve
 * cross-origin tracks with CORS headers — unverified for Bunny; if
 * tracks fail to load the player simply shows no subtitles.
 */
function captionTrackUrl(
  bunnyVideoId: string,
  caption: SecurePlayerCaption
): string {
  const host = process.env.NEXT_PUBLIC_BUNNY_CDN_HOSTNAME;
  const base = host
    ? `https://${host}/${bunnyVideoId}/captions`
    : `/${bunnyVideoId}/captions`;
  return caption.version !== undefined
    ? `${base}/${caption.srclang}.vtt?v=${caption.version}`
    : `${base}/${caption.srclang}.vtt`;
}

export interface SecureWatermarkProps {
  label: string;
  onTamperDetected: () => void;
}

/**
 * Secure, token-gated HLS player for a course lesson.
 * Fetches a fresh signed manifest URL from /api/lessons/[lessonId]/play-token,
 * streams it via hls.js, silently refreshes the token before it expires,
 * and can render a canvas watermark with tamper detection on top.
 */
export function CourseLessonSecurePlayer({
  courseId,
  lessonId,
  watermarkLabel,
  bunnyVideoId,
  captions,
}: SecurePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tampered, setTampered] = useState(false);

  const hasCaptions =
    !!bunnyVideoId && !!captions && captions.length > 0;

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
    const refreshTimer: { current: NodeJS.Timeout | undefined } = {
      current: undefined,
    };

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
      refreshTimer.current = setTimeout(
        refreshToken,
        Math.max(msUntilRefresh, 5000)
      );
    }

    async function refreshToken() {
      const result = await fetchAndLoad();
      if (!result || !hlsRef.current) return;
      hlsRef.current.loadSource(result.playbackUrl);
      const msUntilRefresh =
        (result.expiresAt - Math.floor(Date.now() / 1000) - 60) * 1000;
      refreshTimer.current = setTimeout(
        refreshToken,
        Math.max(msUntilRefresh, 5000)
      );
    }

    void init();
    return () => {
      clearTimeout(refreshTimer.current);
      hlsRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, lessonId]);

  function handleTamper() {
    if (tampered) return;
    setTampered(true);
    videoRef.current?.pause();
    hlsRef.current?.destroy();

    fetch(`/api/courses/${courseId}/lessons/${lessonId}/report-tamper`, {
      method: "POST",
    }).catch(() => {});
  }

  if (error) {
    return (
      <div className="bg-background flex h-full w-full items-center justify-center p-6 text-center text-sm">
        {error}
      </div>
    );
  }

  if (tampered) {
    return (
      <div className="bg-background flex h-full w-full items-center justify-center p-6 text-center text-sm">
        Playback stopped — protected content detected an unauthorized
        modification to this player. Reload the page to continue watching.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        controls
        playsInline
        // Caption tracks are served from the Bunny CDN; only opt into
        // CORS when tracks exist so normal playback is unaffected.
        crossOrigin={hasCaptions ? "anonymous" : undefined}
        className="h-full w-full bg-black object-contain"
        onContextMenu={(e) => e.preventDefault()}
      >
        {hasCaptions &&
          captions.map((caption) => (
            <track
              key={caption.srclang}
              kind="subtitles"
              src={captionTrackUrl(bunnyVideoId, caption)}
              srcLang={caption.srclang}
              label={caption.label}
            />
          ))}
      </video>
      {watermarkLabel && (
        <SecureWatermark
          label={watermarkLabel}
          onTamperDetected={handleTamper}
        />
      )}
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
      if (timestamp - lastFrame > 100) {
        lastFrame = timestamp;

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
