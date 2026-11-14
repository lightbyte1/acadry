"use client";

import { useDndContext, useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  GripVertical,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ContentModule, LessonType } from "@/types/index.t";
import { AddContentPopover } from "./AddContentPopover";
import { LessonRow } from "./LessonRow";

// The module's full-row drop target gets its own id, distinct from the
// module's sortable id — registering both under the same id was the
// root cause of the disappearing-row bug (two droppables fighting over
// one rect, including on the module currently being dragged).
export const moduleDropZoneId = (moduleId: string) => `${moduleId}:dropzone`;
export const isModuleDropZoneId = (id: string) => id.endsWith(":dropzone");
export const moduleIdFromDropZone = (id: string) =>
  id.replace(/:dropzone$/, "");

export function ModuleActions({
  onRename,
  onDelete,
}: {
  onRename: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Module actions"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuItem onSelect={onRename}>
          <Pencil />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={onDelete}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AddModuleDraft({
  value,
  pending,
  onChange,
  onCommit,
  onCancel,
}: {
  value: string;
  pending: boolean;
  onChange: (title: string) => void;
  onCommit: (title: string) => void;
  onCancel: () => void;
}) {
  const settled = useRef(false);

  const commit = (next: string) => {
    if (settled.current || pending) return;
    settled.current = true;
    if (next.trim()) onCommit(next.trim());
    else onCancel();
  };

  return (
    <Button variant="ghost">
      <ChevronDown className="size-5 p-1 select-none [&_svg:not([class*='size-'])]:size-3" />
      {pending ? (
        <span className="truncate text-sm font-medium">{value}</span>
      ) : (
        <input
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(value);
            else if (e.key === "Escape") {
              e.preventDefault();
              onCancel();
            }
          }}
          onBlur={() => commit(value)}
          placeholder="Module name"
          className="text-foreground placeholder:text-muted-foreground ml-0.5 w-full truncate bg-transparent text-sm font-medium outline-none"
        />
      )}
      <div className="ml-auto flex items-center">
        {pending && (
          <Loader2 className="text-muted-foreground size-4 animate-spin" />
        )}
      </div>
    </Button>
  );
}

export function ModuleHeader({
  module,
  collapsed,
  onToggle,
  onRename,
  onDelete,
  showActions = true,
  draggable = false,
  selected = false,
  attributes,
  listeners,
}: {
  module: ContentModule;
  collapsed: boolean;
  onToggle: () => void;
  onRename: () => void;
  onDelete: () => void;
  showActions?: boolean;
  draggable?: boolean;
  selected?: boolean;
  attributes?: ReturnType<typeof useSortable>["attributes"];
  listeners?: ReturnType<typeof useSortable>["listeners"];
}) {
  return (
    <div
      onClick={onToggle}
      className={cn(
        "group/module flex cursor-pointer items-center rounded-2xl px-2 py-1.5 transition-colors",
        selected ? "bg-accent" : "hover:bg-muted"
      )}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={collapsed ? "Expand module" : "Collapse module"}
      >
        <ChevronDown
          className={cn(
            "transition-transform duration-200",
            collapsed && "-rotate-90"
          )}
        />
      </Button>

      {draggable && (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Drag module"
          className="cursor-grab active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </Button>
      )}

      <span
        className={cn(
          "truncate pl-2 text-sm font-medium transition-colors",
          selected
            ? "text-foreground!"
            : "text-muted-foreground! group-hover/module:text-foreground!"
        )}
      >
        {`${module.sort_order + 1}.`} {module.title}
      </span>

      {showActions && (
        <div className="ml-auto">
          <ModuleActions onRename={onRename} onDelete={onDelete} />
        </div>
      )}
    </div>
  );
}

export function ModuleRow({
  module,
  collapsed,
  onToggle,
  onAddContent,
  onRename,
  onDelete,
  selectedLessonId,
  onSelectLesson,
}: {
  module: ContentModule;
  collapsed: boolean;
  onToggle: () => void;
  onAddContent: (type: LessonType) => void;
  onRename: () => void;
  onDelete: () => void;
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
}) {
  const { active } = useDndContext();
  const moduleDragActive = active?.data.current?.type === "module";
  const isActiveModule = active?.id === module.id;

  const { setNodeRef: setDropRef } = useDroppable({
    id: moduleDropZoneId(module.id),
    disabled: !moduleDragActive || isActiveModule,
  });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: module.id,
    data: { type: "module" },
  });

  const isModuleSelected =
    selectedLessonId !== null &&
    module.lessons.some((l) => l.id === selectedLessonId);

  const bodyCollapsed = collapsed || isDragging;

  return (
    <div ref={setDropRef}>
      <div
        ref={setNodeRef}
        style={{
          transform: CSS.Transform.toString(transform),
          transition,
        }}
        className={cn(isDragging && "relative z-10")}
      >
        {isDragging ? (
          <div
            className="border-muted-foreground/25 bg-muted/40 h-10 rounded-2xl border-2 border-dashed"
            aria-hidden
          />
        ) : (
          <ModuleHeader
            module={module}
            collapsed={bodyCollapsed}
            onToggle={onToggle}
            onRename={onRename}
            onDelete={onDelete}
            draggable
            selected={isModuleSelected}
            attributes={attributes}
            listeners={listeners}
          />
        )}
      </div>
      <div
        className={cn(
          "grid transition-all ease-out",
          isDragging ? "duration-0" : "duration-200",
          bodyCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
        )}
      >
        <div
          className={cn(
            "flex flex-col gap-2 overflow-hidden",
            bodyCollapsed ? "min-h-0" : "min-h-px"
          )}
        >
          <div className="my-1 ml-4 flex flex-col gap-1 border-l pl-2">
            <SortableContext
              items={module.lessons.map((l) => l.id)}
              strategy={verticalListSortingStrategy}
            >
              {module.lessons.map((lesson, lessonIndex) => (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  selected={selectedLessonId === lesson.id}
                  onSelect={() => onSelectLesson(lesson.id)}
                  numberLabel={`${module.sort_order + 1}.${lessonIndex + 1}`}
                />
              ))}
            </SortableContext>
            <AddContentPopover onSelect={(type) => onAddContent(type)} />
          </div>
        </div>
      </div>
    </div>
  );
}
