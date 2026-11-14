"use client";

import { useEffect, useState } from "react";
import { isNodeSelection } from "@tiptap/core";
import { useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu as BubbleMenuPrimitive } from "@tiptap/react/menus";
import {
  Bold,
  Code,
  Italic,
  Link as LinkIcon,
  Minus,
  Quote,
  Strikethrough,
  Table2,
  Underline as UnderlineIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function BubbleTooltipButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          className={active ? "bg-accent text-foreground" : undefined}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

function blockTypeOf(editor: Editor): string {
  if (editor.isActive("heading", { level: 2 })) return "h2";
  if (editor.isActive("heading", { level: 3 })) return "h3";
  if (editor.isActive("heading", { level: 4 })) return "h4";
  if (editor.isActive("blockquote")) return "quote";
  if (editor.isActive("codeBlock")) return "code";
  return "paragraph";
}

/** The selected image node, when the selection is a NodeSelection on it. */
function selectedLessonImageNode(editor: Editor) {
  const selection = editor.state.selection;
  if (!isNodeSelection(selection)) return null;
  return selection.node.type.name === "lessonImage" ? selection.node : null;
}

function ImageAltEditor({ editor }: { editor: Editor }) {
  const node = selectedLessonImageNode(editor);
  const [alt, setAlt] = useState<string>(String(node?.attrs.alt ?? ""));

  useEffect(() => {
    setAlt(String(node?.attrs.alt ?? ""));
  }, [node?.attrs.alt]);

  if (!node) return null;

  const commit = (value: string) => {
    editor
      .chain()
      .focus()
      .updateAttributes("lessonImage", { alt: value })
      .run();
  };

  return (
    <div className="bg-popover text-popover-foreground flex items-center gap-1.5 rounded-lg border p-1.5 shadow-md">
      <label htmlFor="lesson-image-alt" className="sr-only">
        Image description
      </label>
      <input
        id="lesson-image-alt"
        type="text"
        value={alt}
        placeholder="Add a description…"
        autoComplete="off"
        onChange={(e) => setAlt(e.target.value)}
        onBlur={() => commit(alt)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(alt);
          }
          if (e.key === "Escape") {
            e.preventDefault();
            editor.chain().focus().run();
          }
        }}
        className="bg-transparent h-7 w-56 px-2 text-xs outline-none placeholder:text-muted-foreground"
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-pressed={alt === ""}
        onClick={() => {
          setAlt("");
          commit("");
        }}
        className="h-7 text-xs"
      >
        Decorative
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          commit(alt);
          editor.chain().focus().run();
        }}
        className="h-7 text-xs"
      >
        Done
      </Button>
    </div>
  );
}

export function LessonEditorBubbleMenu({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      isBold: e.isActive("bold"),
      isItalic: e.isActive("italic"),
      isUnderline: e.isActive("underline"),
      isStrike: e.isActive("strike"),
      isCode: e.isActive("code"),
      isLink: e.isActive("link"),
      isTable: e.isActive("table"),
      isImage: selectedLessonImageNode(e) !== null,
      block: blockTypeOf(e),
    }),
  });

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href as
      | string
      | undefined;
    const url = window.prompt("URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();
    switch (value) {
      case "h2":
        chain.setParagraph().toggleHeading({ level: 2 }).run();
        break;
      case "h3":
        chain.setParagraph().toggleHeading({ level: 3 }).run();
        break;
      case "h4":
        chain.setParagraph().toggleHeading({ level: 4 }).run();
        break;
      case "quote":
        chain.setParagraph().toggleBlockquote().run();
        break;
      case "code":
        chain.setParagraph().toggleCodeBlock().run();
        break;
      default:
        chain.setParagraph().run();
    }
  };

  if (state.isImage) {
    return (
      <BubbleMenuPrimitive
        editor={editor}
        updateDelay={80}
        shouldShow={({ editor: e }) => selectedLessonImageNode(e) !== null}
        options={{ placement: "top", offset: 8 }}
      >
        <ImageAltEditor editor={editor} />
      </BubbleMenuPrimitive>
    );
  }

  return (
    <BubbleMenuPrimitive
      editor={editor}
      updateDelay={80}
      shouldShow={({ editor: e, state: s }) =>
        !s.selection.empty && selectedLessonImageNode(e) === null
      }
      options={{ placement: "top", offset: 8 }}
      className="bg-popover text-popover-foreground border-border flex items-center gap-0.5 rounded-lg border p-1 shadow-md"
    >
      <BubbleTooltipButton
        label="Bold"
        active={state.isBold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Italic"
        active={state.isItalic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Underline"
        active={state.isUnderline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Strikethrough"
        active={state.isStrike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Inline code"
        active={state.isCode}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <Code />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Link"
        active={state.isLink}
        onClick={setLink}
      >
        <LinkIcon />
      </BubbleTooltipButton>

      <div className="bg-border mx-0.5 h-4 w-px shrink-0" />

      <Select value={state.block} onValueChange={setBlock}>
        <SelectTrigger
          size="sm"
          className="h-7 w-[110px] text-xs"
          aria-label="Block type"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="paragraph">Text</SelectItem>
          <SelectItem value="h2">Heading 2</SelectItem>
          <SelectItem value="h3">Heading 3</SelectItem>
          <SelectItem value="h4">Heading 4</SelectItem>
          <SelectItem value="quote">Quote</SelectItem>
          <SelectItem value="code">Code</SelectItem>
        </SelectContent>
      </Select>

      {state.isTable && (
        <>
          <div className="bg-border mx-0.5 h-4 w-px shrink-0" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Table actions"
              >
                <Table2 />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="w-48">
              <DropdownMenuItem
                onSelect={() =>
                  editor.chain().focus().addRowBefore().run()
                }
              >
                Add row above
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => editor.chain().focus().addRowAfter().run()}
              >
                Add row below
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  editor.chain().focus().addColumnBefore().run()
                }
              >
                Add column left
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  editor.chain().focus().addColumnAfter().run()
                }
              >
                Add column right
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => editor.chain().focus().deleteRow().run()}
              >
                Delete row
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => editor.chain().focus().deleteColumn().run()}
              >
                Delete column
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onSelect={() => editor.chain().focus().deleteTable().run()}
              >
                Delete table
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}

      <div className="bg-border mx-0.5 h-4 w-px shrink-0" />
      <BubbleTooltipButton
        label="Divider"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus />
      </BubbleTooltipButton>
      <BubbleTooltipButton
        label="Quote"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote />
      </BubbleTooltipButton>
    </BubbleMenuPrimitive>
  );
}
