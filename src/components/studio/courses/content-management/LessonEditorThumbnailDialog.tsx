"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  COURSE_LESSON_THUMBNAIL_ACCEPT,
  COURSE_LESSON_THUMBNAIL_ACCEPT_LABEL,
} from "@/lib/course-content/lessonContentLimits";
import { validateLessonAsset } from "@/lib/course-content/lessonAssetUpload";

interface LessonEditorThumbnailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Automatic frame from Bunny, used when no override exists. */
  automaticUrl: string | null;
  /** Object-URL override chosen in this dialog (placeholder: not uploaded). */
  overrideUrl: string | null;
  onOverrideUrlChange: (url: string | null) => void;
}

export function LessonEditorThumbnailDialog({
  open,
  onOpenChange,
  automaticUrl,
  overrideUrl,
  onOverrideUrlChange,
}: LessonEditorThumbnailDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Revoke the previous override object URL when it's replaced or cleared.
  const overrideRef = useRef(overrideUrl);
  useEffect(() => {
    return () => {
      if (overrideRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(overrideRef.current);
      }
    };
  }, []);

  const displayUrl = overrideUrl ?? automaticUrl;

  const handleFile = (file: File) => {
    setError(null);
    const validation = validateLessonAsset("thumbnail", file);
    if (!validation.ok) {
      setError(validation.error ?? null);
      return;
    }
    if (overrideRef.current?.startsWith("blob:")) {
      URL.revokeObjectURL(overrideRef.current);
    }
    const url = URL.createObjectURL(file);
    overrideRef.current = url;
    setPreviewLoading(true);
    onOverrideUrlChange(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Thumbnail</DialogTitle>
          <DialogDescription>
            {COURSE_LESSON_THUMBNAIL_ACCEPT_LABEL}.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="border-border relative aspect-video w-full overflow-hidden rounded-lg border">
            {displayUrl ? (
              <>
                {previewLoading && (
                  <Skeleton className="absolute inset-0 z-10 rounded-none" />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={displayUrl}
                  alt={
                    overrideUrl
                      ? "Custom thumbnail preview"
                      : "Automatic video thumbnail"
                  }
                  className="size-full object-cover"
                  onLoad={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setError("That image couldn’t be loaded.");
                  }}
                />
              </>
            ) : (
              <div className="text-muted-foreground flex size-full items-center justify-center text-xs">
                No thumbnail yet
              </div>
            )}
            {overrideUrl && (
              <span className="bg-background/90 absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-xs">
                Custom
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              className="h-8 text-xs"
            >
              <ImagePlus /> Choose image…
            </Button>
            {overrideUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (overrideRef.current?.startsWith("blob:")) {
                    URL.revokeObjectURL(overrideRef.current);
                  }
                  overrideRef.current = null;
                  onOverrideUrlChange(null);
                }}
                className="text-muted-foreground h-8 text-xs"
              >
                <RotateCcw /> Reset to automatic
              </Button>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={COURSE_LESSON_THUMBNAIL_ACCEPT}
            aria-hidden
            tabIndex={-1}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />

          {error && (
            <p aria-live="polite" className={cn("text-destructive text-xs")}>
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button type="button" size="sm" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
