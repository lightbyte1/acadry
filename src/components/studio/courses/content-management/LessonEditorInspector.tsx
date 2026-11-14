"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { LessonDetail } from "@/lib/client/course/course-content.client";
import type { LessonType } from "@/types/index.t";

const lessonTypeLabels: Record<LessonType, string> = {
  video: "Video",
  article: "Article",
  quiz: "Quiz",
  assignment: "Assignment",
};

interface LessonEditorInspectorProps {
  lesson: LessonDetail;
  isPublished: boolean;
  isPreview: boolean;
  onPublishedChange: (value: boolean) => void;
  onPreviewChange: (value: boolean) => void;
  onTypeChange: (type: LessonType) => void;
  onDeleted: () => void;
  deleteLesson: () => void;
  isDeleting: boolean;
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

export function LessonEditorInspector({
  lesson,
  isPublished,
  isPreview,
  onPublishedChange,
  onPreviewChange,
  onTypeChange,
  onDeleted,
  deleteLesson,
  isDeleting,
}: LessonEditorInspectorProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <>
      <div className="flex flex-col gap-5 px-4 py-4">
        {/* Lesson type */}
        <Section label="Lesson type">
          <Select value={lesson.lesson_type} onValueChange={(v) => onTypeChange(v as LessonType)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(lessonTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Section>

        <Separator />

        {/* Publishing */}
        <Section label="Publishing">
          <div className="flex items-center justify-between">
            <Label htmlFor="published-toggle" className="text-sm font-normal">
              Published
            </Label>
            <Switch
              id="published-toggle"
              checked={isPublished}
              onCheckedChange={onPublishedChange}
              aria-label="Toggle published"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="preview-toggle" className="text-sm font-normal">
              Free preview
            </Label>
            <Switch
              id="preview-toggle"
              checked={isPreview}
              onCheckedChange={onPreviewChange}
              aria-label="Toggle free preview"
            />
          </div>
        </Section>

        <Separator />

        {/* Lesson info */}
        {lesson.duration_seconds != null && lesson.duration_seconds > 0 && (
          <>
            <Section label="Details">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-mono text-xs tabular-nums">
                  {Math.floor(lesson.duration_seconds / 60)}m{" "}
                  {lesson.duration_seconds % 60}s
                </span>
              </div>
            </Section>
            <Separator />
          </>
        )}

        {/* Danger zone */}
        <Section label="Danger zone">
          <Button
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 />
            Delete lesson
          </Button>
        </Section>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent showCloseButton={false} className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete lesson?</DialogTitle>
            <DialogDescription>
              &ldquo;{lesson.title}&rdquo; will be permanently deleted. This
              can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={() => {
                setConfirmDelete(false);
                deleteLesson();
              }}
            >
              {isDeleting ? "Deleting\u2026" : "Delete lesson"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
