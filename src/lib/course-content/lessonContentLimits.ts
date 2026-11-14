/**
 * Every client-side limit for lesson content lives here — validation,
 * accept attributes, and helper text all derive from these constants so
 * the editor, resources section, and dialogs can never drift apart.
 * Server-enforced limits come later; these are the client contract.
 */

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const MB = 1024 * 1024;

/* ── Video (upload flow already shipped; moved here from notes lib) ── */
export const COURSE_LESSON_VIDEO_ACCEPT = "video/*";
export const COURSE_LESSON_VIDEO_MAX_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

/* ── Note images ─────────────────────────────────────────────────── */
export const COURSE_LESSON_IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif";
export const COURSE_LESSON_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
export const COURSE_LESSON_IMAGE_MAX_BYTES = 5 * MB;
export const COURSE_LESSON_IMAGE_MAX_DIMENSION = 2000;

/* ── Lesson attachments (Resources) ──────────────────────────────── */
export const COURSE_LESSON_ATTACHMENT_ACCEPT =
  ".pdf,.docx,.pptx,.xlsx,.csv,.txt,.md,.zip,.png,.jpg,.jpeg,.webp";
export const COURSE_LESSON_ATTACHMENT_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/csv",
  "text/plain",
  "text/markdown",
  "text/x-markdown",
  "application/zip",
  "application/x-zip-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;
export const COURSE_LESSON_ATTACHMENT_MAX_BYTES = 25 * MB;
export const COURSE_LESSON_ATTACHMENT_MAX_COUNT = 10;

/* ── Video captions ──────────────────────────────────────────────── */
export const COURSE_LESSON_CAPTION_ACCEPT = ".vtt,.srt";
export const COURSE_LESSON_CAPTION_MAX_BYTES = 1 * MB;

export interface CourseLessonCaptionLanguage {
  code: string;
  label: string;
}

export const COURSE_LESSON_CAPTION_LANGUAGES: CourseLessonCaptionLanguage[] = [
  { code: "en", label: "English" },
  { code: "ar", label: "Arabic" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "pt", label: "Portuguese" },
  { code: "tr", label: "Turkish" },
  { code: "hi", label: "Hindi" },
  { code: "ur", label: "Urdu" },
  { code: "id", label: "Indonesian" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
];

/* ── Video thumbnail ─────────────────────────────────────────────── */
export const COURSE_LESSON_THUMBNAIL_ACCEPT = ".jpg,.jpeg,.png,.webp";
export const COURSE_LESSON_THUMBNAIL_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const COURSE_LESSON_THUMBNAIL_MAX_BYTES = 2 * MB;

/* ── Equations ───────────────────────────────────────────────────── */
export const COURSE_LESSON_MATH_MAX_LATEX_LENGTH = 2000;

/* ── Shared helper text (built from the constants above) ─────────── */
export const COURSE_LESSON_IMAGE_ACCEPT_LABEL = `JPG, PNG, WebP or GIF, up to ${formatFileSize(COURSE_LESSON_IMAGE_MAX_BYTES)}`;
export const COURSE_LESSON_ATTACHMENT_ACCEPT_LABEL = `PDF, DOCX, PPTX, XLSX, CSV, TXT, MD, ZIP, PNG, JPG, WebP — up to ${formatFileSize(COURSE_LESSON_ATTACHMENT_MAX_BYTES)} each, ${COURSE_LESSON_ATTACHMENT_MAX_COUNT} files`;
export const COURSE_LESSON_CAPTION_ACCEPT_LABEL = `VTT or SRT, up to ${formatFileSize(COURSE_LESSON_CAPTION_MAX_BYTES)}`;
export const COURSE_LESSON_THUMBNAIL_ACCEPT_LABEL = `JPG, PNG or WebP, up to ${formatFileSize(COURSE_LESSON_THUMBNAIL_MAX_BYTES)} · 16:9 recommended`;
