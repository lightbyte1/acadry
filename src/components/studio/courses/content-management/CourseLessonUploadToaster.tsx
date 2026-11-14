"use client";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { CircleCheck, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  useCourseLessonUploadStore,
  type CourseLessonUploadTask,
} from "@/store/studio/course-lesson-upload";
import { useCourseLessonVideoStatus } from "@/hooks/studio/courses/useCourseLessonVideoStatus";

function formatUploadSpeed(bytesPerSecond: number): string {
  if (bytesPerSecond <= 0) return "";
  const mbps = bytesPerSecond / (1024 * 1024);
  if (mbps >= 1) return `${mbps.toFixed(1)} MB/s`;
  const kbps = bytesPerSecond / 1024;
  return `${kbps.toFixed(0)} KB/s`;
}

function formatEta(seconds: number): string {
  if (seconds <= 0 || !isFinite(seconds)) return "";
  if (seconds < 60) return `${Math.round(seconds)}s left`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s left`;
}

/**
 * Toast content that subscribes directly to the Zustand store.
 *
 * While the toast is alive it also bridges the server-authoritative
 * resource status (via Realtime) into the store, so the toast flips to
 * "ready"/"failed" when the Bunny webhook lands — even if the tab that
 * started the upload is gone and this one never had the file open.
 */
function LiveUploadToastContent({
  lessonId,
  onDismiss,
}: {
  lessonId: string;
  onDismiss: () => void;
}) {
  const task = useCourseLessonUploadStore((s) => s.tasks[lessonId]);
  const setStatus = useCourseLessonUploadStore((s) => s.setStatus);
  const setError = useCourseLessonUploadStore((s) => s.setError);
  const { resource } = useCourseLessonVideoStatus(lessonId);

  useEffect(() => {
    if (!resource) return;
    if (resource.status === "ready") {
      setStatus(lessonId, "ready");
    } else if (resource.status === "failed") {
      setError(lessonId, resource.error || "Video encoding failed");
    }
  }, [resource, lessonId, setStatus, setError]);

  if (!task) return null;

  const percent = Math.round(task.progress * 100);
  const speed = formatUploadSpeed(task.speed);
  const eta =
    task.speed > 0 && task.progress < 1
      ? formatEta((task.fileSize * (1 - task.progress)) / task.speed)
      : "";

  if (task.status === "ready") {
    return (
      <div className="flex items-center gap-3">
        <CircleCheck className="text-success size-4 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{task.fileName}</p>
          <p className="text-muted-foreground text-xs">Video ready</p>
        </div>
      </div>
    );
  }

  if (task.status === "error") {
    return (
      <div className="flex items-center gap-3">
        <X className="text-destructive size-4 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{task.fileName}</p>
          <p className="text-destructive text-xs">
            {task.errorMessage || "Upload failed"}
          </p>
        </div>
      </div>
    );
  }

  if (task.status === "processing") {
    return (
      <div className="flex items-center gap-3">
        <Loader2 className="text-muted-foreground size-4 shrink-0 animate-spin" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{task.fileName}</p>
          <p className="text-muted-foreground text-xs">
            Uploaded — processing on our servers…
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onDismiss}
          className="shrink-0"
        >
          <X className="size-3.5" />
        </Button>
      </div>
    );
  }

  // uploading
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Loader2 className="text-muted-foreground size-4 shrink-0 animate-spin" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{task.fileName}</p>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs">{percent}%</span>
            {speed && (
              <span className="text-muted-foreground text-xs">{speed}</span>
            )}
            {eta && (
              <span className="text-muted-foreground text-xs">{eta}</span>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onDismiss}
          className="shrink-0"
        >
          <X className="size-3.5" />
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Keep this tab open while uploading
      </p>
      <div className="bg-accent h-1 overflow-hidden rounded-full">
        <div
          className="bg-foreground h-full transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

// Active tus handles live outside React state (not serializable)
export interface CourseLessonVideoUploadHandles {
  abort: () => void;
  pause: () => void;
  resume: () => void;
}

const activeUploads = new Map<string, CourseLessonVideoUploadHandles>();

export function registerCourseLessonVideoUpload(
  lessonId: string,
  handles: CourseLessonVideoUploadHandles
) {
  activeUploads.set(lessonId, handles);
}

export function unregisterCourseLessonVideoUpload(lessonId: string) {
  activeUploads.delete(lessonId);
}

export function abortCourseLessonVideoUpload(lessonId: string) {
  activeUploads.get(lessonId)?.abort();
  activeUploads.delete(lessonId);
}

export function pauseCourseLessonVideoUpload(lessonId: string) {
  activeUploads.get(lessonId)?.pause();
}

export function resumeCourseLessonVideoUpload(lessonId: string) {
  activeUploads.get(lessonId)?.resume();
}

export function CourseLessonUploadToaster() {
  const tasks = useCourseLessonUploadStore((s) => s.tasks);
  const removeTask = useCourseLessonUploadStore((s) => s.removeTask);
  const toastIds = useRef<Map<string, string | number>>(new Map());
  const prevTaskKeysRef = useRef<string>("");

  // Clean up toasts for removed tasks
  useEffect(() => {
    const currentIds = new Set(Object.keys(tasks));
    for (const [lessonId, toastId] of toastIds.current) {
      if (!currentIds.has(lessonId)) {
        toast.dismiss(toastId);
        toastIds.current.delete(lessonId);
      }
    }
  }, [tasks]);

  // Create toasts when new tasks appear; dismiss/recreate only on terminal status changes.
  // LiveUploadToastContent subscribes to the store directly, so progress updates
  // re-render the toast without dismiss/recreate.
  useEffect(() => {
    const currentKeys = Object.keys(tasks).sort().join(",");
    if (currentKeys === prevTaskKeysRef.current) return;
    prevTaskKeysRef.current = currentKeys;

    for (const [lessonId, task] of Object.entries(tasks)) {
      const existingToastId = toastIds.current.get(lessonId);

      // Already have an active toast for this lesson — skip
      if (existingToastId) continue;

      // New task — create live-updating custom toast
      const id = toast.custom(
        () => (
          <LiveUploadToastContent
            lessonId={lessonId}
            onDismiss={() => {
              if (existingToastId) toast.dismiss(existingToastId);
              toastIds.current.delete(lessonId);
              removeTask(lessonId);
            }}
          />
        ),
        {
          id: lessonId,
          duration: Infinity,
          dismissible: false,
          classNames: {
            toast: "group",
          },
        }
      );
      toastIds.current.set(lessonId, id);
    }
  }, [tasks, removeTask]);

  // Handle terminal status transitions (uploading→ready, uploading→error)
  // by dismissing the custom toast and replacing with a standard one.
  useEffect(() => {
    for (const [lessonId, task] of Object.entries(tasks)) {
      if (task.status === "ready") {
        const existingToastId = toastIds.current.get(lessonId);
        if (existingToastId) {
          toast.dismiss(existingToastId);
          toastIds.current.delete(lessonId);
        }
        const id = toast.success("Video ready", {
          id: lessonId,
          description: task.fileName,
          duration: 6000,
          onDismiss: () => {
            removeTask(lessonId);
            toastIds.current.delete(lessonId);
          },
        });
        toastIds.current.set(lessonId, id);
      }

      if (task.status === "error") {
        const existingToastId = toastIds.current.get(lessonId);
        if (existingToastId) {
          toast.dismiss(existingToastId);
          toastIds.current.delete(lessonId);
        }
        const id = toast.error("Upload failed", {
          id: lessonId,
          description: task.errorMessage || "Unknown error",
          duration: Infinity,
        });
        toastIds.current.set(lessonId, id);
      }
    }
  }, [tasks, removeTask]);

  // Refresh recovery: check localStorage for interrupted uploads on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("course-lesson-upload-tasks");
      if (!stored) return;
      const parsed = JSON.parse(stored) as {
        state?: { tasks?: Record<string, CourseLessonUploadTask> };
      };
      const storedTasks = parsed?.state?.tasks;
      if (!storedTasks) return;

      for (const [lessonId, task] of Object.entries(storedTasks)) {
        if (task.status !== "uploading") continue;

        const id = toast.error("Upload interrupted", {
          id: `reconnect-${lessonId}`,
          description: `${task.fileName} — click resume and pick the same file to continue`,
          duration: Infinity,
          action: {
            label: "Resume",
            onClick: () => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "video/*";
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  window.dispatchEvent(
                    new CustomEvent("course-lesson-upload-resume", {
                      detail: {
                        lessonId,
                        courseId: task.courseId,
                        file,
                      },
                    })
                  );
                }
              };
              input.click();
              toast.dismiss(id);
              toastIds.current.delete(`reconnect-${lessonId}`);
              removeTask(lessonId);
            },
          },
        });
        toastIds.current.set(`reconnect-${lessonId}`, id);

        // Drop the stale task so the live-toast effect doesn't render a
        // frozen progress bar alongside the recovery prompt.
        removeTask(lessonId);
      }
    } catch {
      // localStorage parse failure — ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
