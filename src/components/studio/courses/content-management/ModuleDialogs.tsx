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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ContentModule } from "@/types/index.t";

export function RenameModuleDialog({
  module,
  onOpenChange,
  onSubmit,
}: {
  module: ContentModule | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (title: string) => void;
}) {
  const [title, setTitle] = useState("");

  return (
    <Dialog open={!!module} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={() => setTitle(module?.title ?? "")}
        className="max-w-sm"
      >
        <DialogHeader>
          <DialogTitle>Rename module</DialogTitle>
          <DialogDescription>
            Give this module a title that groups its lessons.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="module-title">Module title</Label>
          <Input
            id="module-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && title.trim()) onSubmit(title.trim());
            }}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => title.trim() && onSubmit(title.trim())}
            disabled={!title.trim()}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteModuleDialog({
  module,
  onOpenChange,
  onConfirm,
}: {
  module: ContentModule | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const lessonCount = module?.lessons.length ?? 0;

  return (
    <Dialog open={!!module} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Delete module?</DialogTitle>
          <DialogDescription>
            {lessonCount > 0
              ? `This will permanently delete \u201c${module?.title}\u201d and its ${lessonCount} lesson${lessonCount === 1 ? "" : "s"}.`
              : `This will permanently delete \u201c${module?.title}\u201d.`}{" "}
            This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Delete module
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
