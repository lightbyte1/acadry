"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";

import { LessonEditorInspector } from "@/components/studio/courses/content-management/LessonEditorInspector";
import { LessonEditorNotes } from "@/components/studio/courses/content-management/LessonEditorNotes";
import { LessonEditorResources } from "@/components/studio/courses/content-management/LessonEditorResources";
import { LessonEditorVideoDropzone } from "@/components/studio/courses/content-management/LessonEditorVideoDropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import { useRegisterStudioBreadcrumbs } from "@/store/studio/breadcrumbs";
import {
  useDeleteLesson,
  useLessonDetail,
  useUpdateLesson,
} from "@/hooks/queries/studio/courses/course-content";
import { lessonNotesToMarkdown } from "@/lib/course-content/lessonNotesMarkdown";
import type { LessonType } from "@/types/index.t";
import { ArrowLeft, Loader2 } from "lucide-react";

interface LessonEditorProps {
  courseId: string;
  lessonId: string;
  onBack: () => void;
  onDeleted: () => void;
}

interface LocalState {
  title: string;
  /** GFM Markdown (legacy HTML normalized on load). */
  description: string;
  isPreview: boolean;
  isPublished: boolean;
  lessonType: LessonType;
}

function buildLocalState(
  data: NonNullable<ReturnType<typeof useLessonDetail>["data"]>
): LocalState {
  return {
    title: data.title,
    description: lessonNotesToMarkdown(data.description ?? ""),
    isPreview: data.is_preview ?? false,
    isPublished: data.is_published ?? false,
    lessonType: data.lesson_type,
  };
}

export function LessonEditor({
  courseId,
  lessonId,
  onBack,
  onDeleted,
}: LessonEditorProps) {
  const { course } = useStudioCourse();
  const { data, isLoading, isError, refetch } = useLessonDetail(lessonId);
  const updateLesson = useUpdateLesson(courseId, lessonId);
  const deleteLesson = useDeleteLesson(courseId);
  const pathname = usePathname();

  const [local, setLocal] = useState<LocalState | null>(null);
  const snapshotRef = useRef<LocalState | null>(null);
  const [saveError, setSaveError] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const videoSectionRef = useRef<HTMLDivElement>(null);
  const newLessonAutoFocusedRef = useRef(false);

  // Sync from server data into local state
  useEffect(() => {
    if (!data) return;
    const next = buildLocalState(data);
    setLocal(next);
    snapshotRef.current = next;
    setSaveError(false);
  }, [data]);

  const isDirty = useMemo(() => {
    if (!local || !snapshotRef.current) return false;
    const s = snapshotRef.current;
    return (
      local.title !== s.title ||
      local.description !== s.description ||
      local.isPreview !== s.isPreview ||
      local.isPublished !== s.isPublished ||
      local.lessonType !== s.lessonType
    );
  }, [local]);

  const update = useCallback((patch: Partial<LocalState>) => {
    setLocal((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const save = useCallback(async () => {
    if (!local || !snapshotRef.current || !data) return;
    const s = snapshotRef.current;
    const serverPatch: {
      title?: string;
      description?: string | null;
      is_preview?: boolean;
      is_published?: boolean;
      lesson_type?: LessonType;
    } = {};

    if (local.title !== s.title)
      serverPatch.title = local.title.trim() || "Untitled lesson";
    if (local.description !== s.description)
      serverPatch.description = local.description;
    if (local.isPreview !== s.isPreview) serverPatch.is_preview = local.isPreview;
    if (local.isPublished !== s.isPublished)
      serverPatch.is_published = local.isPublished;
    if (local.lessonType !== s.lessonType)
      serverPatch.lesson_type = local.lessonType;

    if (Object.keys(serverPatch).length === 0) return;

    try {
      setSaveError(false);
      await updateLesson.mutateAsync(serverPatch);
      const trimmedTitle = local.title.trim() || "Untitled lesson";
      snapshotRef.current = { ...local, title: trimmedTitle };
      if (local.title !== trimmedTitle) {
        setLocal((prev) => (prev ? { ...prev, title: trimmedTitle } : prev));
      }
    } catch {
      setSaveError(true);
    }
  }, [local, data, updateLesson]);

  // Breadcrumb: Content > {course} > {lesson} after the param-derived crumbs
  const lessonCrumb = local?.title.trim() || "Untitled lesson";
  useRegisterStudioBreadcrumbs(
    [
      { label: "Content", href: pathname },
      { label: course.title, href: pathname.replace(/\/content$/, "") },
      { label: lessonCrumb },
    ],
    [pathname, course.title, lessonCrumb]
  );

  // Warn before navigating away with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // In-app navigation confirms before leaving while dirty.
  useEffect(() => {
    if (!isDirty) return;
    let revertingPopstate = false;
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;

      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      const lessonRowButton = target?.closest<HTMLButtonElement>("button");
      const isLessonRow = lessonRowButton?.classList.contains("group/lesson-row");
      let navigatesAway = Boolean(isLessonRow);

      if (anchor && (!anchor.target || anchor.target === "_self") && !anchor.download) {
        const destination = new URL(anchor.href, window.location.href);
        const current = new URL(window.location.href);
        navigatesAway ||=
          destination.origin !== current.origin ||
          destination.pathname !== current.pathname ||
          destination.search !== current.search;
      }

      if (!navigatesAway) return;
      if (
        !window.confirm(
          "You have unsaved changes. Leave this lesson without saving?"
        )
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const onPopState = (e: PopStateEvent) => {
      if (revertingPopstate) {
        revertingPopstate = false;
        return;
      }
      if (
        window.confirm(
          "You have unsaved changes. Leave this lesson without saving?"
        )
      ) {
        return;
      }
      e.stopImmediatePropagation();
      revertingPopstate = true;
      window.history.go(1);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState, true);
    };
  }, [isDirty]);

  // ⌘/Ctrl+S saves
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [save]);

  // New lessons: focus the title with text selected
  useEffect(() => {
    if (newLessonAutoFocusedRef.current) return;
    if (!data || isLoading) return;
    if (data.title !== "Untitled lesson") return;
    newLessonAutoFocusedRef.current = true;
    const id = requestAnimationFrame(() => {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    });
    return () => cancelAnimationFrame(id);
  }, [data, isLoading]);

  const handleBack = useCallback(() => {
    if (
      isDirty &&
      !window.confirm(
        "You have unsaved changes. Leave this lesson without saving?"
      )
    ) {
      return;
    }
    onBack();
  }, [isDirty, onBack]);

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const videoButton = videoSectionRef.current?.querySelector("button");
      if (videoButton) {
        videoButton.focus();
        return;
      }
      const notes = document.querySelector<HTMLElement>(
        "#lesson-notes-field [contenteditable], #lesson-notes-field textarea"
      );
      notes?.focus();
    },
    []
  );

  const statusText = saveError
    ? "Couldn't save"
    : updateLesson.isPending
      ? "Saving…"
      : isDirty
        ? "Unsaved changes"
        : "All changes saved";

  // ── Loading state ─────────────────────────────────────────
  if (isLoading || !local) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex h-12 shrink-0 items-center justify-end gap-2 border-b px-6">
          <Skeleton className="h-8 w-28 rounded" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div className="flex min-h-0 flex-1 flex-col overflow-auto">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pt-10 pb-24">
              <Skeleton className="h-8 w-2/3 rounded" />
              <Skeleton className="h-56 w-full rounded-lg" />
              <Skeleton className="h-60 w-full rounded-lg" />
            </div>
          </div>
          <div className="w-full shrink-0 border-t px-4 py-4 lg:w-[280px] lg:border-t-0 lg:border-l">
            <Skeleton className="mb-4 h-4 w-20 rounded" />
            <Skeleton className="mb-3 h-8 w-full rounded" />
            <Skeleton className="mb-4 h-px w-full" />
            <Skeleton className="mb-3 h-4 w-16 rounded" />
            <Skeleton className="mb-2 h-8 w-full rounded" />
            <Skeleton className="h-8 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────
  if (isError || !data) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm font-medium">Couldn&rsquo;t load this lesson.</p>
        <p className="text-muted-foreground text-xs">
          It may have been deleted, or the link is out of date.
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleBack}>
            <ArrowLeft />
            Back to content
          </Button>
          <Button size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  // ── Editor ────────────────────────────────────────────────
  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* ── Save cluster ───────────────────────────────────── */}
      <div className="flex h-12 shrink-0 items-center justify-end gap-2 border-b px-6">
        <span
          aria-live="polite"
          className={
            saveError
              ? "lesson-editor-status text-destructive min-w-0 truncate"
              : "lesson-editor-status text-muted-foreground min-w-0 truncate"
          }
        >
          {statusText}
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="lg"
              onClick={() => void save()}
              disabled={!isDirty || updateLesson.isPending}
              aria-label={saveError ? "Retry saving lesson" : "Save lesson"}
              className="disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
            >
              {updateLesson.isPending && <Loader2 aria-hidden="true" />}
              {saveError ? "Retry" : "Save"}
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            className="lesson-editor-keyboard-tooltip"
          >
            Save with ⌘ S or Ctrl + S
          </TooltipContent>
        </Tooltip>
      </div>

      {/* ── Body ─────────────────────────────────────────── */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* Main editor canvas */}
        <div className="flex min-h-0 flex-1 flex-col overflow-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pt-10 pb-24">
            {/* Title */}
            <Input
              ref={titleInputRef}
              id="lesson-title"
              type="text"
              aria-label="Lesson title"
              value={local.title}
              onChange={(e) => update({ title: e.target.value })}
              onBlur={() => {
                const trimmed = local.title.trim();
                if (trimmed !== local.title) update({ title: trimmed });
              }}
              onKeyDown={handleTitleKeyDown}
              placeholder="Lesson title"
              className="lesson-editor-title h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 py-1 font-medium transition-colors duration-150 ease-out hover:border-border focus:border-foreground focus-visible:border-foreground focus-visible:ring-0 placeholder:text-muted-foreground"
            />

            {/* Video zone (video lessons) */}
            {data.lesson_type === "video" && (
              <div ref={videoSectionRef}>
                <LessonEditorVideoDropzone
                  courseId={courseId}
                  lessonId={lessonId}
                  durationSeconds={data.duration_seconds}
                />
              </div>
            )}

            {/* Lesson notes (Markdown) */}
            <LessonEditorNotes
              markdown={local.description}
              onChange={(markdown) => update({ description: markdown })}
            />

            {/* Resources (placeholder: local state only) */}
            <LessonEditorResources />
          </div>
        </div>

        {/* Right inspector panel */}
        <div className="w-full shrink-0 overflow-y-auto border-t lg:w-[280px] lg:border-t-0 lg:border-l">
          <LessonEditorInspector
            lesson={data}
            isPublished={local.isPublished}
            isPreview={local.isPreview}
            onPublishedChange={(v) => update({ isPublished: v })}
            onPreviewChange={(v) => update({ isPreview: v })}
            onTypeChange={(type) => update({ lessonType: type })}
            onDeleted={onDeleted}
            deleteLesson={() =>
              deleteLesson.mutate(lessonId, { onSuccess: onDeleted })
            }
            isDeleting={deleteLesson.isPending}
          />
        </div>
      </div>
    </div>
  );
}
