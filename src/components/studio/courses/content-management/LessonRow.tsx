import { useDndContext } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ClipboardCheck,
  FileText,
  HelpCircle,
  Play,
  VideoIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn, formatDuration } from "@/lib/utils";
import type { ContentLesson, LessonType } from "@/types/index.t";

const lessonTypeIcon: Record<LessonType, typeof Play> = {
  video: VideoIcon,
  article: FileText,
  quiz: HelpCircle,
  assignment: ClipboardCheck,
};

export function LessonRowContent({
  lesson,
  selected,
  draggable = false,
  isDragging = false,
  numberLabel,
}: {
  lesson: ContentLesson;
  selected: boolean;
  draggable?: boolean;
  isDragging?: boolean;
  numberLabel?: string;
}) {
  const Icon = lessonTypeIcon[lesson.lesson_type] ?? Play;
  const duration = formatDuration(lesson.duration_seconds);

  return (
    <div className="flex w-full items-center gap-2">
      <Icon className="text-muted-foreground size-3.5 shrink-0" />
      {numberLabel && (
        <span className="text-muted-foreground shrink-0 font-mono text-xs">
          {numberLabel}
        </span>
      )}
      <span
        className={cn(
          "group-hover/lesson-row:text-foreground flex-1 truncate mask-[linear-gradient(to_right,black_calc(100%-24px),transparent_100%)] text-start text-sm transition",
          selected ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {lesson.title.trim() || "Untitled lesson"}
      </span>
      <div className="ml-auto flex items-center gap-2">
        {duration && (
          <span className="text-muted-foreground shrink-0 font-mono text-xs">
            {duration}
          </span>
        )}
        {/* {draggable && (
          <GripVertical
            className={cn(
              "text-muted-foreground size-3.5 shrink-0",
              isDragging
                ? "block opacity-60"
                : "hidden opacity-0 group-hover:block group-hover:opacity-100"
            )}
          />
        )} */}
      </div>
    </div>
  );
}

export function LessonRow({
  lesson,
  selected,
  onSelect,
  numberLabel,
}: {
  lesson: ContentLesson;
  selected: boolean;
  onSelect: () => void;
  numberLabel?: string;
}) {
  // While a module is being dragged, lesson rows leave collision
  // detection entirely so module headers stay the only targets —
  // otherwise hovering a lessons area would dead-zone the reorder.
  const { active } = useDndContext();
  const moduleDragActive = active?.data.current?.type === "module";

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: lesson.id,
    data: { type: "lesson" },
    disabled: moduleDragActive,
  });

  return (
    <Button
      ref={setNodeRef}
      variant="ghost"
      {...attributes}
      {...listeners}
      onClick={onSelect}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "group/lesson-row cursor-pointer",
        selected && "bg-accent text-foreground",
        isDragging &&
          "border-muted-foreground/25 bg-muted/40 border-2 border-dashed opacity-0"
      )}
    >
      {!isDragging && (
        <LessonRowContent
          lesson={lesson}
          selected={selected}
          draggable
          isDragging={isDragging}
          numberLabel={numberLabel}
        />
      )}
    </Button>
  );
}
