"use client";

import { useRef, useState } from "react";
import { Captions, Plus, Trash2, X } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  COURSE_LESSON_CAPTION_ACCEPT,
  COURSE_LESSON_CAPTION_ACCEPT_LABEL,
  COURSE_LESSON_CAPTION_LANGUAGES,
} from "@/lib/course-content/lessonContentLimits";
import {
  isWebVtt,
  sanitizeLessonFileName,
  srtToVtt,
  validateLessonAsset,
} from "@/lib/course-content/lessonAssetUpload";

/**
 * Placeholder: caption rows live in component state only. The server
 * round-trip (Bunny captions API) lands later behind the same shape.
 */
export interface LessonCaptionRow {
  id: string;
  languageCode: string;
  fileName: string;
  /** VTT contents, kept in memory until the server upload exists. */
  contents: string;
}

interface LessonEditorCaptionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  captions: LessonCaptionRow[];
  onCaptionsChange: (captions: LessonCaptionRow[]) => void;
}

export function LessonEditorCaptionsDialog({
  open,
  onOpenChange,
  captions,
  onCaptionsChange,
}: LessonEditorCaptionsDialogProps) {
  const [languageCode, setLanguageCode] = useState("en");
  const [error, setError] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<LessonCaptionRow | null>(
    null
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const usedCodes = new Set(captions.map((c) => c.languageCode));
  const availableLanguages = COURSE_LESSON_CAPTION_LANGUAGES.filter(
    (lang) => !usedCodes.has(lang.code)
  );

  const handleFile = async (file: File) => {
    setError(null);
    const validation = validateLessonAsset("caption", file);
    if (!validation.ok) {
      setError(validation.error ?? null);
      return;
    }
    if (usedCodes.has(languageCode)) {
      setError(
        `A ${COURSE_LESSON_CAPTION_LANGUAGES.find((l) => l.code === languageCode)?.label ?? languageCode} caption already exists — remove it first.`
      );
      return;
    }
    try {
      const raw = await file.text();
      const vtt = isWebVtt(raw) ? raw : srtToVtt(raw);
      onCaptionsChange([
        ...captions,
        {
          id: crypto.randomUUID(),
          languageCode,
          fileName: sanitizeLessonFileName(file.name),
          contents: vtt,
        },
      ]);
    } catch {
      setError("Couldn’t read that caption file.");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Captions</DialogTitle>
            <DialogDescription>
              {COURSE_LESSON_CAPTION_ACCEPT_LABEL}. SRT files are converted
              automatically.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            {captions.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {captions.map((caption) => {
                  const language = COURSE_LESSON_CAPTION_LANGUAGES.find(
                    (l) => l.code === caption.languageCode
                  );
                  return (
                    <li
                      key={caption.id}
                      className="border-border flex items-center gap-2 rounded-lg border px-2.5 py-2"
                    >
                      <Captions
                        className="text-muted-foreground size-4 shrink-0"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {language?.label ?? caption.languageCode}
                      </span>
                      <span className="text-muted-foreground max-w-32 shrink-0 truncate text-xs">
                        {caption.fileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Remove ${language?.label ?? caption.languageCode} captions`}
                        onClick={() => setPendingRemove(caption)}
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex items-center gap-2">
              <Select value={languageCode} onValueChange={setLanguageCode}>
                <SelectTrigger
                  size="sm"
                  className="w-40 text-xs"
                  aria-label="Caption language"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableLanguages.length === 0 ? (
                    <SelectItem value="__none" disabled>
                      All languages added
                    </SelectItem>
                  ) : (
                    availableLanguages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={availableLanguages.length === 0}
                onClick={() => inputRef.current?.click()}
                className="h-8 text-xs"
              >
                <Plus /> Add caption file
              </Button>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept={COURSE_LESSON_CAPTION_ACCEPT}
              aria-hidden
              tabIndex={-1}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = "";
              }}
            />

            {error && (
              <p aria-live="polite" className="text-destructive text-xs">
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

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(o) => !o && setPendingRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove these captions?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemove &&
                (COURSE_LESSON_CAPTION_LANGUAGES.find(
                  (l) => l.code === pendingRemove.languageCode
                )?.label ?? pendingRemove.languageCode)}{" "}
              captions will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingRemove)
                  onCaptionsChange(
                    captions.filter((c) => c.id !== pendingRemove.id)
                  );
                setPendingRemove(null);
              }}
            >
              <X /> Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
