"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useCourseLessonVideoStatus,
  type LessonVideoResource,
} from "@/hooks/studio/courses/useCourseLessonVideoStatus";
import {
  startCourseLessonVideoUpload,
  type CourseLessonTusCredentials,
} from "@/lib/client/course/course-lesson-video-upload";
import {
  COURSE_LESSON_VIDEO_ACCEPT,
  COURSE_LESSON_VIDEO_MAX_BYTES,
  formatFileSize,
} from "@/lib/course-content/lessonContentLimits";
import { formatDuration } from "@/lib/utils";
import { useCourseLessonUploadStore } from "@/store/studio/course-lesson-upload";
import { createClient } from "@/supabase/client";
import {
  AlertTriangle,
  Captions,
  Ellipsis,
  ImagePlus,
  Pause,
  Play,
  Replace,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

import {
  pauseCourseLessonVideoUpload,
  abortCourseLessonVideoUpload,
  registerCourseLessonVideoUpload,
  resumeCourseLessonVideoUpload,
  unregisterCourseLessonVideoUpload,
} from "./CourseLessonUploadToaster";
import { CourseLessonSecurePlayer } from "@/components/shared/video/CourseLessonSecurePlayer";
import {
  LessonEditorCaptionsDialog,
  type LessonCaptionRow,
} from "./LessonEditorCaptionsDialog";
import { LessonEditorThumbnailDialog } from "./LessonEditorThumbnailDialog";

interface LessonEditorVideoDropzoneProps {
  courseId: string;
  lessonId: string;
  durationSeconds?: number | null;
}

function thumbnailUrlFor(resource: LessonVideoResource): string | null {
  const host = process.env.NEXT_PUBLIC_BUNNY_CDN_HOSTNAME;
  if (!host) return null;
  if (resource.thumbnail_path) return `https://${host}/${resource.thumbnail_path}`;
  return `https://${host}/${resource.bunny_video_id}/thumbnail.jpg`;
}

function formatUploadSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond <= 0) return "";
  const megabytes = bytesPerSecond / (1024 * 1024);
  return megabytes >= 1
    ? `${megabytes.toFixed(1)} MB/s`
    : `${(bytesPerSecond / 1024).toFixed(0)} KB/s`;
}

function formatUploadEta(seconds: number): string {
  if (seconds <= 0 || !Number.isFinite(seconds)) return "";
  if (seconds < 60) return `${Math.round(seconds)}s left`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s left`;
}

function formatAcceptedVideoTypes(accept: string): string {
  if (accept === "video/*") return "Video files";
  return accept
    .split(",")
    .map((format) => format.trim().replace(/^\./, "").toUpperCase())
    .filter(Boolean)
    .join(", ");
}

export function LessonEditorVideoDropzone({
  courseId,
  lessonId,
  durationSeconds = null,
}: LessonEditorVideoDropzoneProps) {
  const { resource, isLoading } = useCourseLessonVideoStatus(lessonId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startTask = useCourseLessonUploadStore((s) => s.startTask);
  const setProgress = useCourseLessonUploadStore((s) => s.setProgress);
  const setStatus = useCourseLessonUploadStore((s) => s.setStatus);
  const setErrorStore = useCourseLessonUploadStore((s) => s.setError);
  const removeTask = useCourseLessonUploadStore((s) => s.removeTask);
  const task = useCourseLessonUploadStore((s) => s.tasks[lessonId]);

  const [localError, setLocalError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captionsOpen, setCaptionsOpen] = useState(false);
  const [thumbnailOpen, setThumbnailOpen] = useState(false);
  // Placeholder: captions + thumbnail override are local-only until the
  // Bunny API round-trip lands (same shape as the future server state).
  const [captions, setCaptions] = useState<LessonCaptionRow[]>([]);
  const [thumbnailOverrideUrl, setThumbnailOverrideUrl] = useState<
    string | null
  >(null);
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [announcedMilestone, setAnnouncedMilestone] = useState(0);

  const lastBytesRef = useRef(0);
  const lastTimeRef = useRef(0);

  const displayTask = task;
  const displayResource = resource;
  const displayPaused = isPaused;
  const percent = Math.round((task?.progress ?? 0) * 100);
  const speed = isPaused ? "" : formatUploadSpeed(task?.speed ?? 0);
  const eta =
    !isPaused && task?.speed && task.progress < 1
      ? formatUploadEta(
          (task.fileSize * (1 - task.progress)) / task.speed
        )
      : "";

  useEffect(() => {
    const milestone = Math.floor(percent / 25) * 25;
    if (milestone !== announcedMilestone) setAnnouncedMilestone(milestone);
  }, [percent, announcedMilestone]);

  const handleFile = useCallback(
    async (file: File) => {
      if (task?.status === "uploading" && !isPaused) return;

      if (!file.type.startsWith("video/")) {
        setLocalError("Choose a supported video file.");
        return;
      }
      if (
        COURSE_LESSON_VIDEO_MAX_BYTES > 0 &&
        file.size > COURSE_LESSON_VIDEO_MAX_BYTES
      ) {
        setLocalError(
          `File is ${formatFileSize(file.size)} — max ${formatFileSize(COURSE_LESSON_VIDEO_MAX_BYTES)}.`
        );
        return;
      }

      setLocalError(null);
      setIsPaused(false);
      lastBytesRef.current = 0;
      lastTimeRef.current = Date.now();

      try {
        const res = await fetch(
          `/api/courses/${courseId}/lessons/${lessonId}/video-upload-credentials`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: file.name }),
          }
        );
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(
            body?.error || `Failed to start upload (${res.status})`
          );
        }
        const credentials = (await res.json()) as CourseLessonTusCredentials & {
          resourceId: string;
          bunnyVideoId: string;
        };

        startTask(lessonId, courseId, file.name, file.size, {
          resourceId: credentials.resourceId,
          bunnyVideoId: credentials.bunnyVideoId,
        });

        const { tusUpload } = startCourseLessonVideoUpload({
          file,
          bunnyVideoId: credentials.bunnyVideoId,
          credentials,
          onProgress: (bytesUploaded, bytesTotal) => {
            const progress =
              bytesTotal > 0 ? bytesUploaded / bytesTotal : 0;
            const now = Date.now();
            const elapsed = (now - lastTimeRef.current) / 1000;
            const bytesDiff = bytesUploaded - lastBytesRef.current;
            const speed = elapsed > 0 ? bytesDiff / elapsed : 0;
            lastBytesRef.current = bytesUploaded;
            lastTimeRef.current = now;
            setProgress(lessonId, progress, speed);
          },
          onSuccess: () => {
            setProgress(lessonId, 1, 0);
            setStatus(lessonId, "processing");
            unregisterCourseLessonVideoUpload(lessonId);
          },
          onError: (err) => {
            setLocalError(err.message);
            setErrorStore(lessonId, err.message);
            unregisterCourseLessonVideoUpload(lessonId);
          },
        });

        registerCourseLessonVideoUpload(lessonId, {
          abort: () => void tusUpload.abort(),
          // tus-js-client v4: abort() pauses without terminating the
          // server-side upload; start() resumes from the last offset.
          pause: () => void tusUpload.abort(),
          resume: () => tusUpload.start(),
        });
        tusUpload.start();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setLocalError(message);
        setErrorStore(lessonId, message);
        unregisterCourseLessonVideoUpload(lessonId);
      }
    },
    [
      courseId,
      lessonId,
      task?.status,
      isPaused,
      startTask,
      setProgress,
      setStatus,
      setErrorStore,
    ]
  );

  // Refresh recovery: toaster asks the open editor to restart an upload
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as {
        lessonId: string;
        courseId: string;
        file: File;
      };
      if (detail.lessonId === lessonId) {
        void handleFile(detail.file);
      }
    };
    window.addEventListener("course-lesson-upload-resume", handler);
    return () =>
      window.removeEventListener("course-lesson-upload-resume", handler);
  }, [handleFile, lessonId]);

  const handleRemove = async () => {
    if (!resource) return;
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("lesson_video_resources")
      .delete()
      .eq("id", resource.id);
    if (deleteError) {
      setLocalError(deleteError.message);
      return;
    }
    removeTask(lessonId);
    setIsPlaying(false);
  };

  const openPicker = () => fileInputRef.current?.click();

  // Bytes done but the webhook has not advanced the row yet — keep processing visible.
  const showProcessing =
    displayResource?.status === "processing" ||
    (displayTask?.status === "processing" &&
      displayResource?.status !== "ready" &&
      displayResource?.status !== "failed");
  const showFailed =
    displayResource?.status === "failed" || displayTask?.status === "error";
  const showReady = displayResource?.status === "ready";
  const thumbnailUrl = displayResource
    ? thumbnailUrlFor(displayResource)
    : null;
  const posterUrl = thumbnailOverrideUrl ?? thumbnailUrl;
  const duration = formatDuration(
    displayResource?.duration_seconds ?? durationSeconds
  );
  const uploadHelper = [
    formatAcceptedVideoTypes(COURSE_LESSON_VIDEO_ACCEPT),
    COURSE_LESSON_VIDEO_MAX_BYTES > 0
      ? `up to ${formatFileSize(COURSE_LESSON_VIDEO_MAX_BYTES)}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const milestoneText =
    displayTask?.status === "uploading"
      ? `${announcedMilestone}% uploaded`
      : "";

  return (
    <section aria-label="Video" className="flex flex-col gap-2">
      <p className="lesson-editor-section-label text-muted-foreground">Video</p>
      <input
        ref={fileInputRef}
        type="file"
        accept={COURSE_LESSON_VIDEO_ACCEPT}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-lg" />
      ) : displayTask?.status === "uploading" ? (
        /* ── Uploading ──────────────────────────────────────── */
        <div className="border-border flex h-56 w-full flex-col items-center justify-center rounded-lg border px-6">
          <div className="w-full max-w-sm">
            <div className="mb-2 flex min-w-0 items-start justify-between gap-4">
              <div className="min-w-0">
              <p className="min-w-0 truncate text-sm font-medium">
                {displayTask?.fileName}
              </p>
                <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                  {formatFileSize(displayTask?.fileSize ?? 0)}
                </p>
              </div>
              <p className="shrink-0 text-sm tabular-nums">
                {percent}%
              </p>
            </div>
            <Progress
              value={percent}
              aria-label="Video upload progress"
              className="h-1 rounded-none [&_[data-slot=progress-indicator]]:transition-none"
            />
            <p className="text-muted-foreground mt-2 text-xs tabular-nums">
              {[speed, eta].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-2 flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (displayPaused) {
                    resumeCourseLessonVideoUpload(lessonId);
                    setIsPaused(false);
                  } else {
                    pauseCourseLessonVideoUpload(lessonId);
                    setIsPaused(true);
                  }
                }}
              >
                {displayPaused ? (
                  <>
                    <Play /> Resume
                  </>
                ) : (
                  <>
                    <Pause /> Pause
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  abortCourseLessonVideoUpload(lessonId);
                  removeTask(lessonId);
                  setIsPaused(false);
                }}
              >
                <X /> Cancel
              </Button>
            </div>
            <p aria-live="polite" className="text-muted-foreground sr-only">
              {displayPaused ? "Upload paused" : milestoneText}
            </p>
          </div>
        </div>
      ) : showProcessing ? (
        /* ── Processing ─────────────────────────────────────── */
        <div
          aria-live="polite"
          className="border-border flex h-56 w-full flex-col items-center justify-center gap-2 rounded-lg border"
        >
          <div className="relative h-1 w-40">
            <Progress
              value={null}
              aria-label="Video processing"
              className="absolute inset-0 h-1 rounded-none [&_[data-slot=progress-indicator]]:hidden"
            />
            <span
              aria-hidden="true"
              className="bg-foreground absolute inset-y-0 start-0 w-1/3"
            />
          </div>
          <p className="text-sm font-medium">Processing video…</p>
          <p className="text-muted-foreground max-w-56 text-center text-xs">
            You can leave this page
          </p>
        </div>
      ) : showFailed ? (
        /* ── Failed ─────────────────────────────────────────── */
        <div className="border-destructive flex h-56 w-full flex-col items-center justify-center gap-2 rounded-lg border px-6 text-center">
          <div className="bg-muted flex size-10 items-center justify-center rounded-full">
            <AlertTriangle className="text-destructive size-5" />
          </div>
          <p className="text-destructive text-sm font-medium">
            {displayTask?.status === "error" ? "Video upload failed" : "Video processing failed"}
          </p>
          {(displayResource?.error || displayTask?.errorMessage) && (
            <p className="text-muted-foreground max-w-64 text-center text-xs">
              {displayResource?.error || displayTask?.errorMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={openPicker}>
              Try again
            </Button>
            <Button variant="ghost" size="sm" onClick={openPicker}>
              Choose a different file
            </Button>
          </div>
        </div>
      ) : showReady ? (
        /* ── Ready ──────────────────────────────────────────── */
        <div className="w-full">
          {isPlaying ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
              <CourseLessonSecurePlayer
                courseId={courseId}
                lessonId={lessonId}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label="Play lesson video"
              className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-lg border text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {posterUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={posterUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-muted">
                  <Play className="text-muted-foreground size-5" />
                </span>
              )}
              <span
                className={cn(
                  "absolute inset-0 flex items-center justify-center",
                  posterUrl &&
                    "bg-black/40 transition-opacity duration-150 group-hover:bg-black/50 group-focus-visible:bg-black/50"
                )}
              >
                <span className="bg-background flex size-12 items-center justify-center rounded-full">
                  <Play className="text-foreground size-5" />
                </span>
              </span>
              {duration && (
                <span className="bg-foreground/80 text-background absolute right-1.5 bottom-1.5 rounded px-1.5 py-0.5 font-mono text-xs tabular-nums">
                  {duration}
                </span>
              )}
            </button>
          )}
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {displayTask?.fileName ?? "Video ready"}
              </p>
              <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                {[duration, displayTask ? formatFileSize(displayTask.fileSize) : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={openPicker}>
              <Replace />
              Replace
            </Button>
            <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <X />
                  Remove
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove this video?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The video will be removed from this lesson.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setRemoveDialogOpen(false)}>
                    Keep video
                  </AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => {
                      setRemoveDialogOpen(false);
                      void handleRemove();
                    }}
                  >
                    Remove video
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="More video options"
                  className="text-muted-foreground"
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-44">
                <DropdownMenuItem onSelect={() => setCaptionsOpen(true)}>
                  <Captions /> Captions…
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setThumbnailOpen(true)}>
                  <ImagePlus /> Thumbnail…
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          </div>
        </div>
      ) : (
        /* ── Empty ──────────────────────────────────────────── */
        <div
          role="button"
          tabIndex={0}
          aria-describedby={
            localError
              ? "lesson-video-helper lesson-video-error"
              : "lesson-video-helper"
          }
          aria-label="Choose a video file"
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openPicker();
            }
          }}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setDragActive(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={cn(
            "flex h-56 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            dragActive
              ? "border-foreground bg-muted"
              : "border-muted-foreground hover:bg-muted"
          )}
        >
          <span className="bg-muted flex size-10 items-center justify-center rounded-full">
            <Upload className="text-muted-foreground size-5" />
          </span>
          <span className="text-sm font-medium">
            {dragActive ? "Drop to upload" : "Drag and drop a video, or"}
          </span>
          <Button asChild variant="outline" size="sm">
            <span>Choose file</span>
          </Button>
          <span id="lesson-video-helper" className="lesson-editor-section-label text-muted-foreground text-center">
            {uploadHelper}
          </span>
          {resource?.status === "pending" && (
            <span className="text-muted-foreground text-center text-xs">
              An earlier upload didn&apos;t finish — choose a file to restart
            </span>
          )}
        </div>
      )}

      {localError && (
        <p id="lesson-video-error" role="alert" className="text-destructive text-xs">
          {localError}
        </p>
      )}

      <LessonEditorCaptionsDialog
        open={captionsOpen}
        onOpenChange={setCaptionsOpen}
        captions={captions}
        onCaptionsChange={setCaptions}
      />
      <LessonEditorThumbnailDialog
        open={thumbnailOpen}
        onOpenChange={setThumbnailOpen}
        automaticUrl={thumbnailUrl}
        overrideUrl={thumbnailOverrideUrl}
        onOverrideUrlChange={setThumbnailOverrideUrl}
      />
    </section>
  );
}
