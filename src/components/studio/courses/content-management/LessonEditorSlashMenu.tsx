"use client";

import type { Editor } from "@tiptap/react";
import {
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Sigma,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  SquareCode,
  Table,
} from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { insertLessonMathEquation } from "./LessonEditorMathExtensions";
import { LESSON_IMAGE_PICK_EVENT } from "./LessonEditorImageExtension";

export interface LessonEditorSlashItem {
  id: string;
  label: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  run: (editor: Editor) => void;
}

export const lessonEditorSlashItems: LessonEditorSlashItem[] = [
  {
    id: "heading-2",
    label: "Heading 2",
    description: "Section heading",
    keywords: "h2 heading subtitle",
    icon: Heading2,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: "heading-3",
    label: "Heading 3",
    description: "Smaller section heading",
    keywords: "h3 heading",
    icon: Heading3,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    id: "heading-4",
    label: "Heading 4",
    description: "Minor section heading",
    keywords: "h4 heading",
    icon: Heading4,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 4 }).run(),
  },
  {
    id: "bullet-list",
    label: "Bullet list",
    description: "Simple bulleted list",
    keywords: "ul bullet unordered",
    icon: List,
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    id: "numbered-list",
    label: "Numbered list",
    description: "List with numbering",
    keywords: "ol numbered ordered",
    icon: ListOrdered,
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    id: "task-list",
    label: "Task list",
    description: "Track items with checkboxes",
    keywords: "todo checklist task",
    icon: ListChecks,
    run: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    id: "quote",
    label: "Quote",
    description: "Capture a quotation",
    keywords: "blockquote cite",
    icon: Quote,
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    id: "code-block",
    label: "Code block",
    description: "Monospaced code snippet",
    keywords: "code monospace pre",
    icon: SquareCode,
    run: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: "table",
    label: "Table",
    description: "3×3 table to start",
    keywords: "grid table cells",
    icon: Table,
    run: (editor) =>
      editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run(),
  },
  {
    id: "divider",
    label: "Divider",
    description: "Visually separate sections",
    keywords: "hr rule line separator",
    icon: Minus,
    run: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
  {
    id: "image",
    label: "Image",
    description: "Upload a picture",
    keywords: "img picture photo upload media",
    icon: ImageIcon,
    run: () => {
      window.dispatchEvent(new Event(LESSON_IMAGE_PICK_EVENT));
    },
  },
  {
    id: "equation",
    label: "Equation",
    description: "LaTeX math expression",
    keywords: "math latex formula katex",
    icon: Sigma,
    run: (editor) => {
      insertLessonMathEquation(editor);
    },
  },
  {
    id: "link",
    label: "Link",
    description: "Turn text into a hyperlink",
    keywords: "url href anchor",
    icon: LinkIcon,
    run: (editor) => {
      const previousUrl = editor.getAttributes("link").href as
        | string
        | undefined;
      const url = window.prompt("URL", previousUrl);
      if (url === null) return;
      if (url === "") {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
        return;
      }
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
    },
  },
];

interface LessonEditorSlashMenuProps {
  query: string;
  onSelect: (item: LessonEditorSlashItem) => void;
  onQueryChange: (query: string) => void;
  style?: React.CSSProperties;
}

export function LessonEditorSlashMenu({
  query,
  onSelect,
  onQueryChange,
  style,
}: LessonEditorSlashMenuProps) {
  return (
    <div
      role="listbox"
      aria-label="Insert block"
      className="bg-popover text-popover-foreground fixed z-50 w-64 overflow-hidden rounded-lg border shadow-md"
      style={style}
    >
      <Command loop>
        <CommandInput
          value={query}
          onValueChange={onQueryChange}
          autoFocus
          className="sr-only"
          aria-label="Filter blocks"
        />
        <CommandList className="max-h-72 p-1.5">
          <CommandEmpty className="text-muted-foreground px-2 py-3 text-xs">
            No matching blocks…
          </CommandEmpty>
          <CommandGroup>
            {lessonEditorSlashItems.map((item) => (
              <CommandItem
                key={item.id}
                value={`${item.label} ${item.keywords}`}
                onSelect={() => onSelect(item)}
                className="gap-2 px-2 py-1.5"
              >
                <item.icon className="text-muted-foreground size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {item.description}
                  </span>
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}
