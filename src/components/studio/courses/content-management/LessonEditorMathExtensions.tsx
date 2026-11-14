"use client";

import { InputRule, Node, mergeAttributes, type Editor } from "@tiptap/core";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { useCallback } from "react";

import { cn } from "@/lib/utils";
import {
  LESSON_MATH_BLOCK_ATTR,
  LESSON_MATH_INLINE_ATTR,
  LESSON_MATH_LATEX_ATTR,
  renderLessonMath,
} from "@/lib/course-content/lessonNotesMath";

/** Fired when a math node wants the latex editor popover opened. */
export const LESSON_MATH_EDIT_EVENT = "course-lesson-math-edit";

export interface LessonMathEditDetail {
  /** Stable node identity — preferred over pos, which can shift. */
  uid: string;
  display: boolean;
}

/**
 * Find the math node with this uid and return its current position.
 * Returns null when the node has been deleted.
 */
export function findLessonMathPos(
  editor: Editor,
  uid: string
): { pos: number; latex: string } | null {
  let result: { pos: number; latex: string } | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (result) return false;
    if (
      (node.type.name === "lessonMathInline" ||
        node.type.name === "lessonMathBlock") &&
      node.attrs.uid === uid
    ) {
      result = { pos, latex: String(node.attrs.latex ?? "") };
      return false;
    }
    return true;
  });
  return result;
}

/** Apply new latex to a math node by uid. Returns false if it's gone. */
export function setLessonMathLatex(
  editor: Editor,
  uid: string,
  latex: string
): boolean {
  let found = false;
  editor.commands.command(({ tr }) => {
    tr.doc.descendants((node, pos) => {
      if (found) return false;
      if (
        (node.type.name === "lessonMathInline" ||
          node.type.name === "lessonMathBlock") &&
        node.attrs.uid === uid
      ) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, latex });
        found = true;
        return false;
      }
      return true;
    });
    return found;
  });
  return found;
}

/** Delete a math node by uid (empty equation on popover close). */
export function deleteLessonMathNode(editor: Editor, uid: string): boolean {
  let found = false;
  editor.commands.command(({ tr }) => {
    tr.doc.descendants((node, pos) => {
      if (found) return false;
      if (
        (node.type.name === "lessonMathInline" ||
          node.type.name === "lessonMathBlock") &&
        node.attrs.uid === uid
      ) {
        tr.delete(pos, pos + node.nodeSize);
        found = true;
        return false;
      }
      return true;
    });
    return found;
  });
  return found;
}

function MathView({
  latex,
  display,
  onEdit,
}: {
  latex: string;
  display: boolean;
  onEdit: () => void;
}) {
  const source = latex.trim();
  if (!source) {
    return (
      <button
        type="button"
        onClick={onEdit}
        className={cn(
          "border-border text-muted-foreground hover:bg-accent inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-xs transition-colors duration-150",
          display && "my-1 w-full justify-center py-1.5"
        )}
      >
        Equation…
      </button>
    );
  }

  const { html, error } = renderLessonMath(source, display);
  if (html) {
    return (
      <button
        type="button"
        onClick={onEdit}
        title={source}
        className={cn(
          "hover:bg-accent/50 rounded text-left transition-colors duration-150",
          display && "my-1 block w-full py-1 text-center"
        )}
        // KaTeX owns its own semantics; this is a click target only.
        aria-label={`Equation ${source}. Edit`}
      >
        <span dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onEdit}
      className={cn(
        "border-destructive/50 text-destructive hover:bg-accent/50 block rounded-md border border-dashed px-2 py-1 text-left transition-colors duration-150",
        display && "my-1 w-full"
      )}
    >
      <span dir="ltr" className="block font-mono text-xs break-words">
        {source}
      </span>
      {error && (
        <span className="mt-1 block text-xs" role="alert">
          {error}
        </span>
      )}
    </button>
  );
}

function useMathNodeView(display: boolean) {
  const edit = useCallback(
    (uid: string) => {
      window.dispatchEvent(
        new CustomEvent<LessonMathEditDetail>(LESSON_MATH_EDIT_EVENT, {
          detail: { uid, display },
        })
      );
    },
    [display]
  );
  return edit;
}

function LessonMathInlineNodeView(props: NodeViewProps) {
  const edit = useMathNodeView(false);
  const uid = String(props.node.attrs.uid ?? "");
  return (
    <NodeViewWrapper as="span" className="lesson-math-inline">
      <MathView
        latex={String(props.node.attrs.latex ?? "")}
        display={false}
        onEdit={() => edit(uid)}
      />
    </NodeViewWrapper>
  );
}

function LessonMathBlockNodeView(props: NodeViewProps) {
  const edit = useMathNodeView(true);
  const uid = String(props.node.attrs.uid ?? "");
  return (
    <NodeViewWrapper className="lesson-math-block">
      <MathView
        latex={String(props.node.attrs.latex ?? "")}
        display
        onEdit={() => edit(uid)}
      />
    </NodeViewWrapper>
  );
}

const latexAttr = {
  default: "",
  parseHTML: (element: HTMLElement) =>
    element.getAttribute(LESSON_MATH_LATEX_ATTR) ?? "",
  renderHTML: (attributes: Record<string, unknown>) => ({
    [LESSON_MATH_LATEX_ATTR]: String(attributes.latex ?? ""),
  }),
};

/** Stable identity so popover commits survive position shifts. */
const uidAttr = {
  default: () => crypto.randomUUID(),
  rendered: false as const,
};

export const LessonMathInline = Node.create({
  name: "lessonMathInline",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return { latex: latexAttr, uid: uidAttr };
  },

  parseHTML() {
    return [
      {
        tag: "span",
        getAttrs: (element) => {
          const el = element as HTMLElement;
          if (!el.hasAttribute(LESSON_MATH_INLINE_ATTR)) return false;
          return { latex: el.getAttribute(LESSON_MATH_LATEX_ATTR) ?? "" };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        [LESSON_MATH_INLINE_ATTR]: "",
        dir: "ltr",
      }),
      String(node.attrs.latex ?? ""),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(LessonMathInlineNodeView);
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\$([^$\n]+)\$$/,
        handler: ({ range, match, chain }) => {
          const latex = match[1]?.trim();
          if (!latex) return;
          chain()
            .deleteRange(range)
            .insertContent({
              type: this.name,
              attrs: { latex },
            })
            .run();
        },
      }),
    ];
  },
});

export const LessonMathBlock = Node.create({
  name: "lessonMathBlock",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return { latex: latexAttr, uid: uidAttr };
  },

  parseHTML() {
    return [
      {
        tag: "div",
        getAttrs: (element) => {
          const el = element as HTMLElement;
          if (!el.hasAttribute(LESSON_MATH_BLOCK_ATTR)) return false;
          return { latex: el.getAttribute(LESSON_MATH_LATEX_ATTR) ?? "" };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        [LESSON_MATH_BLOCK_ATTR]: "",
        dir: "ltr",
      }),
      String(node.attrs.latex ?? ""),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(LessonMathBlockNodeView);
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\$\$([^$\n]+)\$\$$/,
        handler: ({ range, match, chain }) => {
          const latex = match[1]?.trim();
          if (!latex) return;
          chain()
            .deleteRange(range)
            .insertContent([
              { type: this.name, attrs: { latex } },
              { type: "paragraph" },
            ])
            .run();
        },
      }),
    ];
  },
});

/**
 * Insert an empty block equation at the cursor and open the latex
 * popover for it (slash-menu "Equation" flow).
 */
export function insertLessonMathEquation(editor: Editor): boolean {
  const uid = crypto.randomUUID();
  const inserted = editor
    .chain()
    .focus()
    .insertContent([
      { type: "lessonMathBlock", attrs: { latex: "", uid } },
      { type: "paragraph" },
    ])
    .run();
  if (!inserted) return false;
  window.dispatchEvent(
    new CustomEvent<LessonMathEditDetail>(LESSON_MATH_EDIT_EVENT, {
      detail: { uid, display: true },
    })
  );
  return true;
}
