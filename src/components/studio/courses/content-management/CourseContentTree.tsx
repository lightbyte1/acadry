"use client";

import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  contentTreeKey,
  useCreateLesson,
  useCreateModule,
  useDeleteModule,
  useMoveLessons,
  useRenameModule,
  useReorderModules,
} from "@/hooks/queries/studio/courses/course-content";
import {
  applyLessonMove,
  applyModuleMove,
  flattenTree,
} from "@/lib/client/course/course-content.reorder";
import { cn } from "@/lib/utils";
import type { ContentLesson, ContentModule, LessonType } from "@/types/index.t";
import { LessonRowContent } from "./LessonRow";
import { DeleteModuleDialog, RenameModuleDialog } from "./ModuleDialogs";
import {
  AddModuleDraft,
  ModuleHeader,
  ModuleRow,
  isModuleDropZoneId,
  moduleIdFromDropZone,
} from "./ModuleRow";

const COURSE_FOCUS = "course" as const;

export function CourseContentTreeSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-3">
      <Skeleton className="h-7 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-16 w-full rounded-lg" />
    </div>
  );
}

export interface CourseContentTreeProps {
  courseId: string;
  modules: ContentModule[];
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  onSelectCourse: () => void;
}

type PendingCommit =
  | {
      type: "module";
      modules: ContentModule[];
      updates: Parameters<ReturnType<typeof useReorderModules>["mutate"]>[0];
    }
  | {
      type: "lesson";
      modules: ContentModule[];
      updates: Parameters<ReturnType<typeof useMoveLessons>["mutate"]>[0];
    };

function resolveModuleId(
  base: ContentModule[],
  overId: string
): string | undefined {
  if (isModuleDropZoneId(overId)) return moduleIdFromDropZone(overId);
  if (base.some((m) => m.id === overId)) return overId;
  return base.find((m) => m.lessons.some((l) => l.id === overId))?.id;
}

export function CourseContentTree({
  courseId,
  modules,
  selectedLessonId,
  onSelectLesson,
  onSelectCourse,
}: CourseContentTreeProps) {
  const queryClient = useQueryClient();
  const createModule = useCreateModule(courseId);
  const createLesson = useCreateLesson(courseId);
  const renameModule = useRenameModule(courseId);
  const deleteModule = useDeleteModule(courseId);
  const reorderModules = useReorderModules(courseId);
  const moveLessons = useMoveLessons(courseId);

  // previewModules is what's actually rendered. It tracks `modules`
  // 1:1 whenever no drag is in progress, and diverges live during a
  // drag to show the "make room" reorder as it happens. baseModulesRef
  // is a frozen snapshot taken at drag-start — every onDragOver tick
  // recomputes fresh from that snapshot (never cumulatively from the
  // previous preview), so small resolution errors can never compound
  // into drift by the time you actually drop.
  const [previewModules, setPreviewModules] =
    useState<ContentModule[]>(modules);
  const baseModulesRef = useRef<ContentModule[]>(modules);
  const isDraggingRef = useRef(false);
  const pendingCommitRef = useRef<PendingCommit | null>(null);

  useEffect(() => {
    if (isDraggingRef.current) return;
    baseModulesRef.current = modules;
    setPreviewModules(modules);
  }, [modules]);

  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);
  const expandedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedLessonId || selectedLessonId === expandedForRef.current)
      return;
    const mod = modules.find((m) =>
      m.lessons.some((l) => l.id === selectedLessonId)
    );
    if (!mod) return;
    expandedForRef.current = selectedLessonId;
    setExpandedModuleId(mod.id);
  }, [selectedLessonId, modules]);

  const [renamingModule, setRenamingModule] = useState<ContentModule | null>(
    null
  );
  const [deletingModule, setDeletingModule] = useState<ContentModule | null>(
    null
  );
  const [draft, setDraft] = useState<{
    title: string;
    pending: boolean;
  } | null>(null);
  const [draggingModule, setDraggingModule] = useState<ContentModule | null>(
    null
  );
  const [draggingLesson, setDraggingLesson] = useState<ContentLesson | null>(
    null
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const toggleCollapsed = (moduleId: string) => {
    setExpandedModuleId((prev) => (prev === moduleId ? null : moduleId));
  };

  const handleAddModule = () => setDraft({ title: "", pending: false });

  const handleCommitDraft = (title: string) => {
    setDraft({ title, pending: true });
    createModule.mutate(
      { title, sortOrder: previewModules.length },
      { onSettled: () => setDraft(null) }
    );
  };

  const handleAddContent = (moduleId: string, lessonType: LessonType) => {
    const mod = previewModules.find((m) => m.id === moduleId);
    setExpandedModuleId(moduleId);
    createLesson.mutate(
      {
        moduleId,
        title: "Untitled lesson",
        sortOrder: mod?.lessons.length ?? 0,
        lessonType,
      },
      { onSuccess: (lesson) => onSelectLesson(lesson.id) }
    );
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    isDraggingRef.current = true;
    pendingCommitRef.current = null;

    if (active.data.current?.type === "module") {
      setDraggingModule(
        baseModulesRef.current.find((m) => m.id === active.id) ?? null
      );
    } else if (active.data.current?.type === "lesson") {
      const lesson = baseModulesRef.current
        .flatMap((m) => m.lessons)
        .find((l) => l.id === active.id);
      setDraggingLesson(lesson ?? null);
    }
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const base = baseModulesRef.current;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    if (active.data.current?.type === "module") {
      const targetId = resolveModuleId(base, overId);
      if (!targetId || targetId === activeId) return;
      const result = applyModuleMove(base, activeId, targetId);
      if (!result) return;
      pendingCommitRef.current = {
        type: "module",
        modules: result.modules,
        updates: result.updates,
      };
      setPreviewModules(result.modules);
      return;
    }

    if (active.data.current?.type === "lesson") {
      const result = applyLessonMove(base, activeId, overId);
      if (!result) return;
      pendingCommitRef.current = {
        type: "lesson",
        modules: result.modules,
        updates: result.updates,
      };
      setPreviewModules(result.modules);
    }
  };

  const handleDragEnd = (_event: DragEndEvent) => {
    isDraggingRef.current = false;
    setDraggingModule(null);
    setDraggingLesson(null);

    const pending = pendingCommitRef.current;
    pendingCommitRef.current = null;

    if (!pending) {
      // No valid move — snap back to whatever the server last confirmed.
      setPreviewModules(baseModulesRef.current);
      return;
    }

    baseModulesRef.current = pending.modules;
    setPreviewModules(pending.modules);
    queryClient.setQueryData(contentTreeKey(courseId), pending.modules);

    if (pending.type === "module") {
      reorderModules.mutate(pending.updates);
    } else {
      moveLessons.mutate(pending.updates);
    }
  };

  const handleDragCancel = () => {
    isDraggingRef.current = false;
    setDraggingModule(null);
    setDraggingLesson(null);
    pendingCommitRef.current = null;
    setPreviewModules(baseModulesRef.current);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

    const order = flattenTree(previewModules, expandedModuleId);
    const current = selectedLessonId ?? COURSE_FOCUS;
    const index = order.indexOf(current);
    if (index === -1) return;

    e.preventDefault();
    const next = order[e.key === "ArrowDown" ? index + 1 : index - 1];
    if (next === undefined) return;
    if (next === COURSE_FOCUS) onSelectCourse();
    else onSelectLesson(next);
  };

  const empty = previewModules.length === 0;
  const isReordering = reorderModules.isPending || moveLessons.isPending;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      modifiers={[restrictToVerticalAxis]}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="flex min-h-0 flex-1 flex-col gap-2 outline-none"
      >
        <div className="flex flex-col gap-2">
          {empty ? (
            draft ? (
              <AddModuleDraft
                value={draft.title}
                pending={draft.pending}
                onChange={(title) => setDraft({ title, pending: false })}
                onCommit={handleCommitDraft}
                onCancel={() => setDraft(null)}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <p className="text-sm font-medium">No modules yet</p>
                <p className="text-muted-foreground text-xs">
                  Start by adding your first module.
                </p>
                <Button onClick={handleAddModule}>
                  <Plus />
                  Add module
                </Button>
              </div>
            )
          ) : (
            <>
              <SortableContext
                items={previewModules.map((m) => m.id)}
                strategy={verticalListSortingStrategy}
              >
                <div
                  className={cn(
                    "flex flex-col gap-1 transition-opacity duration-200",
                    isReordering && "pointer-events-none opacity-50"
                  )}
                >
                  {previewModules.map((module) => (
                    <ModuleRow
                      key={module.id}
                      module={module}
                      collapsed={expandedModuleId !== module.id}
                      onToggle={() => toggleCollapsed(module.id)}
                      onAddContent={(type) => handleAddContent(module.id, type)}
                      onRename={() => setRenamingModule(module)}
                      onDelete={() => setDeletingModule(module)}
                      selectedLessonId={selectedLessonId}
                      onSelectLesson={onSelectLesson}
                    />
                  ))}
                </div>
              </SortableContext>

              {draft && (
                <AddModuleDraft
                  value={draft.title}
                  pending={draft.pending}
                  onChange={(title) => setDraft({ title, pending: false })}
                  onCommit={handleCommitDraft}
                  onCancel={() => setDraft(null)}
                />
              )}

              <Button
                variant="outline"
                onClick={handleAddModule}
                className="w-full justify-center gap-2 font-normal"
              >
                <Plus className="size-4" />
                Add module
              </Button>
            </>
          )}
        </div>
      </div>

      <DragOverlay>
        {draggingModule && (
          <div className="bg-popover rounded-2xl shadow-lg">
            <ModuleHeader
              module={draggingModule}
              collapsed
              onToggle={() => {}}
              onRename={() => {}}
              onDelete={() => {}}
              draggable={false}
              showActions={false}
            />
          </div>
        )}
        {draggingLesson && (
          <div className="bg-popover flex items-center rounded-xl px-3 py-2 shadow-lg">
            <LessonRowContent lesson={draggingLesson} selected={false} />
          </div>
        )}
      </DragOverlay>

      <RenameModuleDialog
        module={renamingModule}
        onOpenChange={(open) => !open && setRenamingModule(null)}
        onSubmit={(title) => {
          if (renamingModule)
            renameModule.mutate({ moduleId: renamingModule.id, title });
          setRenamingModule(null);
        }}
      />

      <DeleteModuleDialog
        module={deletingModule}
        onOpenChange={(open) => !open && setDeletingModule(null)}
        onConfirm={() => {
          if (deletingModule) deleteModule.mutate(deletingModule.id);
          setDeletingModule(null);
        }}
      />
    </DndContext>
  );
}
