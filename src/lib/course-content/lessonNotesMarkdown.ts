/**
 * Lesson notes are stored as GFM Markdown in lessons.description.
 *
 * Legacy rows contain TipTap HTML. On load we sniff HTML and convert it
 * once with turndown; every save writes Markdown back. Rendering for
 * students goes through react-markdown + remark-gfm (never raw HTML).
 */
import MarkdownIt from "markdown-it";
import taskLists from "markdown-it-task-lists";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

import {
  registerLessonImageTurndown,
  registerLessonMathMarkdownIt,
  registerLessonMathTurndown,
} from "@/lib/course-content/lessonNotesMath";

// Re-exported so existing importers keep a single source of truth.
export {
  COURSE_LESSON_VIDEO_ACCEPT,
  COURSE_LESSON_VIDEO_MAX_BYTES,
  formatFileSize,
} from "@/lib/course-content/lessonContentLimits";

type MarkdownItInstance = InstanceType<typeof MarkdownIt>;

let md: MarkdownItInstance | null = null;
let turndown: TurndownService | null = null;

function getMarkdownIt(): MarkdownItInstance {
  if (!md) {
    md = new MarkdownIt("commonmark", { breaks: true, linkify: true });
    md.enable(["strikethrough"]);
    md.use(taskLists, { enabled: true });
    registerLessonMathMarkdownIt(md);
    // Lesson title owns H1; clamp stored H1 down to H2 (open + close tags).
    const rules = md.renderer.rules;
    const defaultHeadingOpen = rules.heading_open;
    rules.heading_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      if (token.tag === "h1") token.tag = "h2";
      if (defaultHeadingOpen) {
        return defaultHeadingOpen(tokens, idx, options, env, self);
      }
      return self.renderToken(tokens, idx, options);
    };
    const defaultHeadingClose = rules.heading_close;
    rules.heading_close = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      if (token.tag === "h1") token.tag = "h2";
      if (defaultHeadingClose) {
        return defaultHeadingClose(tokens, idx, options, env, self);
      }
      return self.renderToken(tokens, idx, options);
    };
  }
  return md;
}

function getTurndown(): TurndownService {
  if (!turndown) {
    turndown = new TurndownService({
      headingStyle: "atx",
      hr: "---",
      bulletListMarker: "-",
      codeBlockStyle: "fenced",
      fence: "```",
      emDelimiter: "*",
    });
    turndown.use(gfm);
    // Added after gfm so they take precedence (turndown unshifts rules).
    registerLessonMathTurndown(turndown);
    registerLessonImageTurndown(turndown);
    // gfm's strikethrough emits a single tilde; markdown-it needs double.
    turndown.addRule("strike", {
      filter: (node) =>
        node.nodeName === "S" ||
        node.nodeName === "DEL" ||
        node.nodeName === "STRIKE",
      replacement: (content) => `~~${content}~~`,
    });
    // TipTap emits these; turndown doesn't know them by default.
    turndown.addRule("underline", {
      filter: ["u", "ins"],
      replacement: (content) => `_${content}_`,
    });
    turndown.remove(["script", "style"]);
  }
  return turndown;
}

const HTML_SNIFF =
  /^\s*<(?:p|h[1-6]|ul|ol|li|blockquote|pre|code|hr|div|span|strong|em|u|s|table|thead|tbody|tr|td|th|a|img|figure|figcaption)\b/i;

/** True when stored description looks like legacy TipTap HTML. */
export function looksLikeHtml(value: string): boolean {
  return HTML_SNIFF.test(value);
}

/** MD → HTML for TipTap. Output is TipTap-schema HTML, not arbitrary HTML. */
export function lessonNotesMarkdownToHtml(markdown: string): string {
  if (!markdown.trim()) return "";
  return getMarkdownIt().render(markdown);
}

/** TipTap HTML → GFM Markdown (saves + source-mode entry). */
export function lessonNotesHtmlToMarkdown(html: string): string {
  if (!html.trim()) return "";
  return getTurndown()
    .turndown(html)
    // turndown-plugin-gfm pads task items with extra spaces; collapse them.
    .replace(/^(\s*[-*+]) +(\[[ xX]\]) +/gm, "$1 $2 ")
    .trim();
}

/**
 * Normalize whatever is in the DB to Markdown for editing/display.
 * Legacy HTML is converted; Markdown passes through untouched.
 */
export function lessonNotesToMarkdown(stored: string): string {
  if (!stored.trim()) return "";
  if (looksLikeHtml(stored)) return lessonNotesHtmlToMarkdown(stored);
  return stored;
}

/** Editor content always round-trips through Markdown state. */
export function lessonNotesEditorHtml(markdown: string): string {
  return markdown.trim() ? lessonNotesMarkdownToHtml(markdown) : "";
}
