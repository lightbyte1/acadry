/**
 * Lesson-note equations: `$…$` inline and `$$…$$` block.
 *
 * Storage stays pure Markdown (remark-math reads it on the student
 * side). For the TipTap editor we translate math into inert
 * `data-lesson-math` nodes via markdown-it + turndown; KaTeX only ever
 * renders inside NodeViews — stored HTML never contains KaTeX markup.
 */
import katex from "katex";
import {
  type MarkdownIt as MarkdownItInstance,
  type StateBlock,
  type StateInline,
} from "markdown-it";
import TurndownService from "turndown";

import { COURSE_LESSON_MATH_MAX_LATEX_LENGTH } from "@/lib/course-content/lessonContentLimits";

export const LESSON_MATH_INLINE_ATTR = "data-lesson-math-inline";
export const LESSON_MATH_BLOCK_ATTR = "data-lesson-math-block";
export const LESSON_MATH_LATEX_ATTR = "data-latex";

export interface LessonMathRendered {
  html: string | null;
  /** Short, human-facing error when latex is invalid. */
  error: string | null;
}

/**
 * Render latex with KaTeX for live previews and NodeViews.
 * Invalid latex yields an error instead of throwing — the editor and
 * the student renderer both degrade to showing the raw source.
 */
export function renderLessonMath(
  latex: string,
  display: boolean
): LessonMathRendered {
  const source = latex.trim();
  if (!source) return { html: null, error: null };
  if (source.length > COURSE_LESSON_MATH_MAX_LATEX_LENGTH) {
    return {
      html: null,
      error: `Equation is too long (max ${COURSE_LESSON_MATH_MAX_LATEX_LENGTH} characters).`,
    };
  }
  try {
    const html = katex.renderToString(source, {
      displayMode: display,
      throwOnError: true,
      output: "html",
      strict: false,
      trust: false,
    });
    return { html, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid LaTeX";
    return { html: null, error: message.split("\n")[0] };
  }
}

/* ── markdown-it rules (editor source → TipTap HTML) ─────────────── */

/** Block: `$$` on its own line, latex, `$$`. */
function lessonMathBlockRule(
  state: StateBlock,
  startLine: number,
  endLine: number,
  silent: boolean
): boolean {
  const startPos = state.bMarks[startLine] + state.tShift[startLine];
  const maxPos = state.eMarks[startLine];
  if (startPos + 2 > maxPos) return false;
  if (state.src.slice(startPos, startPos + 2) !== "$$") return false;
  if (state.sCount[startLine] - state.blkIndent >= 4) return false;

  let nextLine = startLine + 1;
  let latex: string | null = null;

  // Same-line form: $$x^2$$
  const rest = state.src.slice(startPos + 2, maxPos);
  const closeIdx = rest.lastIndexOf("$$");
  if (rest.length > 0 && closeIdx !== -1 && !rest.slice(closeIdx + 2).trim()) {
    latex = rest.slice(0, closeIdx).trim();
  } else {
    // Multi-line form: $$\n…\n$$
    let found = false;
    while (nextLine < endLine) {
      const lineStart =
        state.bMarks[nextLine] + state.tShift[nextLine];
      const lineEnd = state.eMarks[nextLine];
      if (state.src.slice(lineStart, lineEnd).trim() === "$$") {
        found = true;
        break;
      }
      nextLine++;
    }
    if (!found) return false;
    latex = state.src
      .slice(maxPos + 1, state.bMarks[nextLine] + state.tShift[nextLine])
      .trim();
  }

  if (!latex) return false;
  if (!silent) {
    const token = state.push("lesson_math_block", "div", 0);
    token.block = true;
    token.content = latex;
    token.markup = "$$";
    token.map = [startLine, nextLine + 1];
  }
  state.line = nextLine + 1;
  return true;
}

/** Inline: `$latex$` — no leading/trailing space inside the dollars. */
function lessonMathInlineRule(state: StateInline, silent: boolean): boolean {
  const start = state.pos;
  const src = state.src;
  if (src.charCodeAt(start) !== 0x24 /* $ */) return false;
  if (src.charCodeAt(start + 1) === 0x24) return false; // block form

  let pointer = start + 1;
  let latex = "";
  while (pointer < src.length) {
    const code = src.charCodeAt(pointer);
    if (code === 0x0a /* \n */) return false;
    if (code === 0x5c /* \ */) {
      if (pointer + 1 >= src.length) return false;
      latex += src.slice(pointer, pointer + 2);
      pointer += 2;
      continue;
    }
    if (code === 0x24 /* $ */) {
      if (!latex || /^\s|\s$/.test(latex)) return false;
      if (!silent) {
        const token = state.push("lesson_math_inline", "span", 0);
        token.content = latex.trim();
        token.markup = "$";
      }
      state.pos = pointer + 1;
      return true;
    }
    latex += src[pointer];
    pointer++;
  }
  return false;
}

/**
 * Register math parsing on a markdown-it instance. Replaces `$…$`
 * spans and `$$…$$` blocks with data-attribute nodes that TipTap's
 * math extensions know how to parse. Everything else passes through.
 */
export function registerLessonMathMarkdownIt(md: MarkdownItInstance): void {
  md.block.ruler.before("paragraph", "lesson_math_block", lessonMathBlockRule, {
    alt: ["paragraph", "reference", "blockquote", "list"],
  });
  md.inline.ruler.before("emphasis", "lesson_math_inline", lessonMathInlineRule);

  md.renderer.rules.lesson_math_inline = (tokens, idx) => {
    const latex = tokens[idx].content;
    return `<span ${LESSON_MATH_INLINE_ATTR} ${LESSON_MATH_LATEX_ATTR}="${md.utils.escapeHtml(latex)}">${md.utils.escapeHtml(latex)}</span>`;
  };
  md.renderer.rules.lesson_math_block = (tokens, idx) => {
    const latex = tokens[idx].content;
    return `<div ${LESSON_MATH_BLOCK_ATTR} ${LESSON_MATH_LATEX_ATTR}="${md.utils.escapeHtml(latex)}">${md.utils.escapeHtml(latex)}</div>\n`;
  };
}

/* ── turndown rules (TipTap HTML → editor source) ────────────────── */

/**
 * Register math serialization on a turndown instance. Inline and
 * block math nodes become `$…$` / `$$…$$` again; their (escaped
 * text) bodies are replaced wholesale so nothing stale leaks into
 * stored markdown.
 */
export function registerLessonMathTurndown(turndown: TurndownService): void {
  turndown.addRule("lessonMathInline", {
    filter: (node) =>
      node.nodeType === 1 &&
      (node as Element).hasAttribute?.(LESSON_MATH_INLINE_ATTR),
    replacement: (_content, node) => {
      const latex = (node as Element).getAttribute(LESSON_MATH_LATEX_ATTR);
      return latex ? `$${latex}$` : "";
    },
  });
  turndown.addRule("lessonMathBlock", {
    filter: (node) =>
      node.nodeType === 1 &&
      (node as Element).hasAttribute?.(LESSON_MATH_BLOCK_ATTR),
    replacement: (_content, node) => {
      const latex = (node as Element).getAttribute(LESSON_MATH_LATEX_ATTR);
      return latex ? `\n\n$$\n${latex}\n$$\n\n` : "";
    },
  });
}

/* ── image serialization (dims round-trip via title) ─────────────── */

/**
 * Register image serialization on a turndown instance. TipTap images
 * carry width/height; those are encoded into the markdown title as
 * `800x600` so re-opening the editor restores dimensions (no CLS).
 * Images mid-upload or in an error state never reach stored markdown.
 */
export function registerLessonImageTurndown(turndown: TurndownService): void {
  turndown.addRule("lessonImage", {
    filter: (node) =>
      node.nodeType === 1 && (node as Element).nodeName === "IMG",
    replacement: (_content, node) => {
      const image = node as Element;
      const src = image.getAttribute("src") ?? "";
      const alt = image.getAttribute("alt") ?? "";
      const width = image.getAttribute("width");
      const height = image.getAttribute("height");
      const title = image.getAttribute("title");
      const dims = width && height ? `${width}x${height}` : (title ?? "");
      const titleSuffix = dims ? ` "${dims}"` : "";
      const altEscaped = alt.replace(/"/g, '\\"');
      return `![${altEscaped}](${src}${titleSuffix})`;
    },
  });
  // Added last so it wins (turndown rules unshift): in-flight images
  // are excluded from the markdown until their upload resolves.
  turndown.addRule("lessonImageUploading", {
    filter: (node) =>
      node.nodeType === 1 &&
      (node as Element).nodeName === "IMG" &&
      (node as Element).hasAttribute("data-upload-state"),
    replacement: () => "",
  });
}
