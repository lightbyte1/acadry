"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { COURSE_LESSON_MATH_MAX_LATEX_LENGTH } from "@/lib/course-content/lessonContentLimits";
import { renderLessonMath } from "@/lib/course-content/lessonNotesMath";
import {
  deleteLessonMathNode,
  findLessonMathPos,
  setLessonMathLatex,
} from "./LessonEditorMathExtensions";

interface LessonEditorMathPopoverProps {
  editor: Editor;
  uid: string;
  display: boolean;
  onClosed: () => void;
}

/**
 * LaTeX editor for a math node. Anchored over the node itself; closing
 * with empty latex removes the node, closing with content commits it.
 */
export function LessonEditorMathPopover({
  editor,
  uid,
  display,
  onClosed,
}: LessonEditorMathPopoverProps) {
  const found = findLessonMathPos(editor, uid);
  const [latex, setLatex] = useState(found?.latex ?? "");
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Anchor to wherever the node currently lives in the DOM.
  useEffect(() => {
    const locate = () => {
      const position = findLessonMathPos(editor, uid);
      if (!position) {
        onClosed();
        return;
      }
      const dom = editor.view.nodeDOM(position.pos);
      const element =
        dom instanceof HTMLElement
          ? dom
          : dom instanceof Element
            ? (dom as Element).firstElementChild
            : null;
      if (element instanceof HTMLElement) {
        setAnchorRect(element.getBoundingClientRect());
      }
    };
    locate();
    const onScrollOrResize = () => locate();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [editor, uid, onClosed]);

  useEffect(() => {
    textareaRef.current?.focus();
    textareaRef.current?.select();
  }, []);

  const preview = useMemo(() => renderLessonMath(latex, display), [latex, display]);

  const commit = () => {
    const trimmed = latex.trim();
    if (!trimmed) {
      deleteLessonMathNode(editor, uid);
    } else {
      setLessonMathLatex(editor, uid, trimmed);
    }
    onClosed();
  };

  return (
    <Popover open onOpenChange={(open) => !open && commit()}>
      <PopoverAnchor asChild>
        <span
          aria-hidden
          className="pointer-events-none fixed z-40"
          style={
            anchorRect
              ? {
                  top: anchorRect.top,
                  left: anchorRect.left,
                  width: anchorRect.width,
                  height: anchorRect.height,
                }
              : { top: 0, left: 0 }
          }
        />
      </PopoverAnchor>
      <PopoverContent
        align="center"
        side={display ? "bottom" : "top"}
        className="w-80 gap-3 rounded-lg p-3"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="lesson-math-latex"
            className="text-sm font-medium"
          >
            {display ? "Equation" : "Inline equation"}
          </label>
          <span className="text-muted-foreground text-xs tabular-nums">
            {latex.length}/{COURSE_LESSON_MATH_MAX_LATEX_LENGTH}
          </span>
        </div>
        <Textarea
          id="lesson-math-latex"
          ref={textareaRef}
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
          value={latex}
          maxLength={COURSE_LESSON_MATH_MAX_LATEX_LENGTH}
          onChange={(e) => setLatex(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              commit();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              commit();
            }
          }}
          placeholder={display ? "E = mc^2" : "x^2 + y^2 = z^2"}
          className="min-h-[72px] resize-y font-mono text-xs"
        />
        {(latex.trim() || preview.html) && (
          <div
            aria-label="Preview"
            className="bg-muted/40 flex min-h-[40px] items-center justify-center overflow-x-auto rounded-md px-3 py-2"
          >
            {preview.html ? (
              <span
                dir="ltr"
                className="text-sm"
                dangerouslySetInnerHTML={{ __html: preview.html }}
              />
            ) : (
              <span className="text-muted-foreground font-mono text-xs break-all">
                {latex.trim() || " "}
              </span>
            )}
          </div>
        )}
        {preview.error && (
          <p className="text-destructive text-xs" role="alert">
            {preview.error}
          </p>
        )}
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setLatex("");
              commit();
            }}
            className="text-muted-foreground h-8 text-xs"
          >
            Remove
          </Button>
          <Button type="button" size="sm" onClick={commit} className="h-8 text-xs">
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
