"use client";

import { useCallback, useRef, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Check,
  GripVertical,
  Paperclip,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";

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
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  COURSE_LESSON_ATTACHMENT_ACCEPT,
  COURSE_LESSON_ATTACHMENT_MAX_COUNT,
} from "@/lib/course-content/lessonContentLimits";
import {
  formatFileSize,
} from "@/lib/course-content/lessonContentLimits";
import {
  sanitizeLessonFileName,
  uploadLessonAssetPlaceholder,
  validateLessonAsset,
} from "@/lib/course-content/lessonAssetUpload";

interface LessonResourceItem {
  id: string;
  name: string;
  sizeBytes: number;
  /** Placeholder: object URL. Real storage path lands later. */
  url: string | null;
  uploadState: "uploading" | "ready" | "error";
  uploadProgress: number;
  /** Kept in memory for retry; not serialized. */
  file?: File;
}

function formatUploadState(item: LessonResourceItem): string {
  if (item.uploadState === "uploading")
    return `Uploading… ${Math.round(item.uploadProgress * 100)}%`;
  if (item.uploadState === "error") return "Upload failed";
  return formatFileSize(item.sizeBytes);
}

function LessonResourceRow({
  item,
  onRename,
  onRetry,
  onRemove,
}: {
  item: LessonResourceItem;
  onRename: (id: string, name: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(item.name);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "border-border flex items-center gap-2 rounded-lg border px-2 py-1.5",
        isDragging && "bg-accent relative z-10 shadow-md"
      )}
    >
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground cursor-grab touch-none active:cursor-grabbing"
        aria-label={`Reorder ${item.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <Paperclip className="text-muted-foreground size-4 shrink-0" />
      {editing ? (
        <form
          className="min-w-0 flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            onRename(item.id, draftName.trim() || item.name);
            setEditing(false);
          }}
        >
          <Input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={() => {
              onRename(item.id, draftName.trim() || item.name);
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraftName(item.name);
                setEditing(false);
              }
            }}
            aria-label={`Rename ${item.name}`}
            className="h-7 text-xs"
          />
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraftName(item.name);
            setEditing(true);
          }}
          className="min-w-0 flex-1 truncate text-left text-sm hover:underline"
          aria-label={`Rename ${item.name}`}
        >
          {item.name}
        </button>
      )}
      <span
        className={cn(
          "w-28 shrink-0 text-right text-xs tabular-nums",
          item.uploadState === "error"
            ? "text-destructive"
            : "text-muted-foreground"
        )}
      >
        {formatUploadState(item)}
      </span>
      {item.uploadState === "uploading" && (
        <Progress
          value={Math.round(item.uploadProgress * 100)}
          className="h-1 w-16 shrink-0"
          aria-label={`Upload progress for ${item.name}`}
        />
      )}
      {item.uploadState === "error" && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`Retry upload of ${item.name}`}
          onClick={() => onRetry(item.id)}
        >
          <RotateCcw />
        </Button>
      )}
      {item.uploadState === "ready" && (
        <Check className="text-muted-foreground size-4 shrink-0" aria-hidden />
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Remove ${item.name}`}
        onClick={() => onRemove(item.id)}
      >
        <Trash2 />
      </Button>
    </li>
  );
}

export function LessonEditorResources() {
  const [items, setItems] = useState<LessonResourceItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<LessonResourceItem | null>(
    null
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const patchItem = useCallback(
    (id: string, patch: Partial<LessonResourceItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const startUpload = useCallback(
    (item: LessonResourceItem, file: File) => {
      patchItem(item.id, { uploadState: "uploading", uploadProgress: 0 });
      void uploadLessonAssetPlaceholder(file, {
        onProgress: (fraction) =>
          patchItem(item.id, { uploadProgress: fraction }),
      })
        .then((result) =>
          patchItem(item.id, {
            url: result.src,
            sizeBytes: result.sizeBytes,
            uploadState: "ready",
            uploadProgress: 1,
          })
        )
        .catch(() => patchItem(item.id, { uploadState: "error" }));
    },
    [patchItem]
  );

  const addFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList);
      if (files.length === 0) return;

      setError(null);
      const accepted: { item: LessonResourceItem; file: File }[] = [];
      for (const file of files) {
        const validation = validateLessonAsset("attachment", file, {
          currentCount: items.length + accepted.length,
        });
        if (!validation.ok) {
          setError(validation.error ?? "That file can’t be added.");
          continue;
        }
        const id = crypto.randomUUID();
        accepted.push({
          file,
          item: {
            id,
            name: sanitizeLessonFileName(file.name),
            sizeBytes: file.size,
            url: null,
            uploadState: "uploading",
            uploadProgress: 0,
            file,
          },
        });
      }
      if (accepted.length === 0) return;
      setItems((prev) => [...prev, ...accepted.map((a) => a.item)]);
      for (const { item, file } of accepted) startUpload(item, file);
    },
    [items.length, startUpload]
  );

  const handleDrop = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      setItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.id === active.id);
        const newIndex = prev.findIndex((i) => i.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });
    },
    []
  );

  return (
    <section aria-label="Resources" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Resources</span>
          <span className="text-muted-foreground text-xs">
            {items.length}/{COURSE_LESSON_ATTACHMENT_MAX_COUNT}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={items.length >= COURSE_LESSON_ATTACHMENT_MAX_COUNT}
          onClick={() => inputRef.current?.click()}
          className="h-8 text-xs"
        >
          <Upload /> Add files
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={COURSE_LESSON_ATTACHMENT_ACCEPT}
        aria-hidden
        tabIndex={-1}
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {error && (
        <p aria-live="polite" className="text-destructive text-xs">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDrop}
        >
          <SortableContext
            items={items.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="flex flex-col gap-1.5">
              {items.map((item) => (
                <LessonResourceRow
                  key={item.id}
                  item={item}
                  onRename={(id, name) => patchItem(id, { name })}
                  onRetry={(id) => {
                    const target = items.find((i) => i.id === id);
                    if (target?.file) startUpload(target, target.file);
                  }}
                  onRemove={(id) => {
                    const target = items.find((i) => i.id === id);
                    if (target) setPendingRemove(target);
                  }}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => !open && setPendingRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this file?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemove?.name} will be removed from this lesson’s
              resources.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingRemove)
                  setItems((prev) =>
                    prev.filter((i) => i.id !== pendingRemove.id)
                  );
                setPendingRemove(null);
              }}
            >
              <X /> Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
