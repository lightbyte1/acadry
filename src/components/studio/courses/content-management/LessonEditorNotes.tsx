"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TiptapLink from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
  Table,
  TableRow,
  TableHeader,
  TableCell,
} from "@tiptap/extension-table";
import { useCallback, useEffect, useRef, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import { COURSE_LESSON_IMAGE_ACCEPT } from "@/lib/course-content/lessonContentLimits";
import {
  lessonNotesEditorHtml,
  lessonNotesHtmlToMarkdown,
} from "@/lib/course-content/lessonNotesMarkdown";

import { LessonEditorBubbleMenu } from "./LessonEditorBubbleMenu";
import {
  LessonEditorSlashMenu,
  type LessonEditorSlashItem,
} from "./LessonEditorSlashMenu";
import {
  LessonMathBlock,
  LessonMathInline,
  LESSON_MATH_EDIT_EVENT,
  type LessonMathEditDetail,
} from "./LessonEditorMathExtensions";
import { LessonImage, insertLessonImageUpload, LESSON_IMAGE_PICK_EVENT } from "./LessonEditorImageExtension";
import { LessonEditorMathPopover } from "./LessonEditorMathPopover";

interface LessonEditorNotesProps {
  markdown: string;
  onChange: (markdown: string) => void;
}

export function LessonEditorNotes({
  markdown,
  onChange,
}: LessonEditorNotesProps) {
  const [sourceMode, setSourceMode] = useState(false);
  const [slash, setSlash] = useState<{
    from: number;
    query: string;
    x: number;
    y: number;
  } | null>(null);
  const [mathEdit, setMathEdit] = useState<LessonMathEditDetail | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastMarkdownRef = useRef(markdown);
  const slashCandidateRef = useRef(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);

  const closeSlash = useCallback(() => setSlash(null), []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Placeholder.configure({
        placeholder: "Write something for your students…",
      }),
      TiptapLink.configure({
        openOnClick: false,
        autolink: true,
        protocols: ["http", "https"],
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          class: "text-primary underline",
        },
      }),
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      LessonMathInline,
      LessonMathBlock,
      LessonImage,
    ],
    content: lessonNotesEditorHtml(markdown),
    editorProps: {
      attributes: {
        "aria-label": "Lesson notes",
        dir: "auto",
        class:
          "lesson-notes-editor min-h-[240px] max-w-none focus:outline-none text-sm leading-relaxed",
      },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []);
        const image = files.find((file) => file.type.startsWith("image/"));
        if (!image || !editorRef.current) return false;
        event.preventDefault();
        void insertLessonImageUpload(editorRef.current, image).then(
          (result) => setImageError(result.error ?? null)
        );
        return true;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(
          (event as DragEvent).dataTransfer?.files ?? []
        );
        const image = files.find((file) => file.type.startsWith("image/"));
        if (!image || !editorRef.current) return false;
        event.preventDefault();
        void insertLessonImageUpload(editorRef.current, image).then(
          (result) => setImageError(result.error ?? null)
        );
        return true;
      },
    },
    onUpdate: ({ editor: e }) => {
      const next = lessonNotesHtmlToMarkdown(e.getHTML());

      // Slash menu: opened by typing "/" into an empty paragraph.
      if (slashCandidateRef.current) {
        slashCandidateRef.current = false;
        const { $from, empty } = e.state.selection;
        if (empty && $from.parent.type.name === "paragraph") {
          const text = $from.parent.textContent;
          if (text === "/") {
            const from = e.state.selection.from - 1;
            const coords = e.view.coordsAtPos(from);
            const rect = wrapperRef.current?.getBoundingClientRect();
            const x = (rect ? coords.left - rect.left : coords.left) - 8;
            const belowY = (rect ? coords.bottom - rect.top : coords.bottom) + 8;
            const flip = belowY + 300 > window.innerHeight;
            setSlash({
              from,
              query: "",
              x: Math.max(0, x),
              y: flip ? Math.max(0, belowY - 340) : belowY,
            });
          }
        }
      } else if (slash) {
        // Keep the query in sync; close when the "/" is gone or a space is typed.
        const { $from } = e.state.selection;
        const between = e.state.doc.textBetween(
          slash.from,
          $from.pos,
          " ",
          "￼"
        );
        if (!between.startsWith("/") || between.includes(" ")) {
          closeSlash();
        } else {
          const query = between.slice(1);
          if (query !== slash.query) setSlash({ ...slash, query });
        }
      }

      lastMarkdownRef.current = next;
      onChange(next);
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // KaTeX styles for equation NodeViews (both editor and source mode).
  useEffect(() => {
    void import("katex/dist/katex.min.css");
  }, []);

  // Equation popover: math NodeViews dispatch this when clicked.
  useEffect(() => {
    const onMathEdit = (event: Event) => {
      const detail = (event as CustomEvent<LessonMathEditDetail>).detail;
      setMathEdit(detail);
    };
    window.addEventListener(LESSON_MATH_EDIT_EVENT, onMathEdit);
    return () =>
      window.removeEventListener(LESSON_MATH_EDIT_EVENT, onMathEdit);
  }, []);

  // Slash menu's Image item triggers the hidden file input.
  useEffect(() => {
    const onPick = () => imageInputRef.current?.click();
    window.addEventListener(LESSON_IMAGE_PICK_EVENT, onPick);
    return () => window.removeEventListener(LESSON_IMAGE_PICK_EVENT, onPick);
  }, []);

  const handleImageFiles = useCallback(
    (files: FileList | null) => {
      if (!files || !editorRef.current) return;
      const image = Array.from(files).find((file) =>
        file.type.startsWith("image/")
      );
      if (!image) {
        setImageError("That doesn’t look like an image.");
        return;
      }
      void insertLessonImageUpload(editorRef.current, image).then((result) =>
        setImageError(result.error ?? null)
      );
    },
    []
  );

  // External markdown changes (discard, lesson switch) re-seed the editor.
  useEffect(() => {
    if (!editor || markdown === lastMarkdownRef.current) return;
    lastMarkdownRef.current = markdown;
    editor.commands.setContent(lessonNotesEditorHtml(markdown), {
      emitUpdate: false,
    });
    closeSlash();
  }, [editor, markdown, closeSlash]);

  const runSlashItem = useCallback(
    (item: LessonEditorSlashItem) => {
      if (!editor || !slash) return;
      const to = editor.state.selection.from;
      editor.chain().focus().deleteRange({ from: slash.from, to }).run();
      item.run(editor);
      closeSlash();
    },
    [editor, slash, closeSlash]
  );

  const handleWrapperKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!editor) return;
      if (slash) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeSlash();
          return;
        }
        // cmdk handles arrows/enter while its input is focused
        return;
      }
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        editor.state.selection.empty
      ) {
        const { $from } = editor.state.selection;
        if (
          $from.parent.type.name === "paragraph" &&
          $from.parent.textContent.length === 0
        ) {
          slashCandidateRef.current = true;
        }
      }
    },
    [editor, slash, closeSlash]
  );

  // Close the slash menu when focus fully leaves the editor.
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleBlur = useCallback(() => {
    blurTimerRef.current = setTimeout(closeSlash, 150);
  }, [closeSlash]);
  const handleFocus = useCallback(() => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
  }, []);
  useEffect(
    () => () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    },
    []
  );

  return (
    <section aria-label="Lesson notes" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Lesson notes</span>
          <span className="text-muted-foreground text-xs">Optional</span>
        </div>
        <Toggle
          size="sm"
          variant="outline"
          pressed={sourceMode}
          onPressedChange={setSourceMode}
          aria-label="Markdown source mode"
          className="text-xs"
        >
          Markdown
        </Toggle>
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept={COURSE_LESSON_IMAGE_ACCEPT}
        aria-hidden
        tabIndex={-1}
        className="hidden"
        onChange={(e) => {
          handleImageFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {imageError && (
        <p aria-live="polite" className="text-destructive text-xs">
          {imageError}
        </p>
      )}

      <div
        ref={wrapperRef}
        onKeyDown={handleWrapperKeyDown}
        onBlur={handleBlur}
        onFocus={handleFocus}
        className={cn(
          "relative -mx-3 rounded-lg border border-transparent px-3 py-2 transition-colors duration-150",
          "hover:border-border focus-within:border-border"
        )}
      >
        {sourceMode ? (
          <Textarea
            dir="auto"
            value={markdown}
            onChange={(e) => {
              lastMarkdownRef.current = e.target.value;
              onChange(e.target.value);
            }}
            aria-label="Lesson notes (Markdown source)"
            placeholder="Write something for your students…"
            className="min-h-[240px] resize-y border-none bg-transparent px-0 py-0 text-sm leading-relaxed shadow-none focus-visible:ring-0"
          />
        ) : (
          <>
            <div id="lesson-notes-field">
              <EditorContent editor={editor} />
            </div>
            {editor && <LessonEditorBubbleMenu editor={editor} />}
            {slash && editor && (
              <LessonEditorSlashMenu
                query={slash.query}
                onQueryChange={(query) => setSlash({ ...slash, query })}
                onSelect={runSlashItem}
                style={{ top: slash.y, left: slash.x }}
              />
            )}
            {mathEdit && editor && (
              <LessonEditorMathPopover
                editor={editor}
                uid={mathEdit.uid}
                display={mathEdit.display}
                onClosed={() => setMathEdit(null)}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}

export type { Editor };
