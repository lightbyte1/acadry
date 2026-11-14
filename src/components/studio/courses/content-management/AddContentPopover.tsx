"use client";

import { ClipboardCheck, FileText, HelpCircle, Play, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { LessonType } from "@/types/index.t";

const lessonTypes: { type: LessonType; label: string; icon: typeof Play }[] = [
  { type: "video", label: "Video", icon: Play },
  { type: "article", label: "Article", icon: FileText },
  { type: "quiz", label: "Quiz", icon: HelpCircle },
  { type: "assignment", label: "Assignment", icon: ClipboardCheck },
];

export function AddContentPopover({
  onSelect,
}: {
  onSelect: (type: LessonType) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground w-full justify-start gap-2 text-sm font-normal"
          onClick={(e) => e.stopPropagation()}
        >
          <Plus className="size-4" />
          Add Content
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={8}
        className="w-48 p-1.5"
      >
        <div className="flex flex-col gap-0.5">
          {lessonTypes.map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              onClick={() => {
                onSelect(type);
                setOpen(false);
              }}
              className="hover:bg-muted flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-normal transition-colors"
            >
              <Icon className="text-muted-foreground size-3.5" />
              {label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
