/**
 * Client-side asset handling for lesson content: validation, filename
 * sanitizing, caption format conversion, and image downscaling.
 *
 * Uploads currently run through `uploadLessonAssetPlaceholder`, which
 * simulates progress and keeps bytes in memory (object URLs). The
 * server-backed storage upload lands later behind the same signature —
 * callers only ever see progress callbacks and a resolved src path.
 */
import {
  COURSE_LESSON_ATTACHMENT_MAX_BYTES,
  COURSE_LESSON_ATTACHMENT_MAX_COUNT,
  COURSE_LESSON_ATTACHMENT_MIME_TYPES,
  COURSE_LESSON_CAPTION_MAX_BYTES,
  COURSE_LESSON_IMAGE_MAX_BYTES,
  COURSE_LESSON_IMAGE_MAX_DIMENSION,
  COURSE_LESSON_IMAGE_MIME_TYPES,
  COURSE_LESSON_THUMBNAIL_MAX_BYTES,
  COURSE_LESSON_THUMBNAIL_MIME_TYPES,
  formatFileSize,
} from "@/lib/course-content/lessonContentLimits";

export type LessonAssetKind = "image" | "attachment" | "caption" | "thumbnail";

export interface LessonAssetValidation {
  ok: boolean;
  error?: string;
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

/**
 * Original names are display metadata only — storage keys are generated.
 * Strips path segments, control characters, and leading dots.
 */
export function sanitizeLessonFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? name;
  // eslint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return cleaned.replace(/^\.+/, "").slice(0, 180) || "file";
}

const EXT_MIME: Record<string, readonly string[]> = {
  jpg: COURSE_LESSON_IMAGE_MIME_TYPES,
  jpeg: COURSE_LESSON_IMAGE_MIME_TYPES,
  png: COURSE_LESSON_IMAGE_MIME_TYPES,
  webp: COURSE_LESSON_IMAGE_MIME_TYPES,
  gif: COURSE_LESSON_IMAGE_MIME_TYPES,
  pdf: ["application/pdf"],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  xlsx: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  pptx: [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  csv: ["text/csv", "application/csv", "text/x-csv", "application/vnd.ms-excel"],
  txt: ["text/plain"],
  md: ["text/markdown", "text/x-markdown", "text/plain"],
  zip: ["application/zip", "application/x-zip-compressed"],
  vtt: ["text/vtt", "text/plain", "application/octet-stream"],
  srt: ["text/plain", "application/octet-stream"],
};

function checkExtensionAndMime(
  file: File,
  allowedExtensions: readonly string[],
  allowedMimeTypes: readonly string[]
): LessonAssetValidation {
  const ext = extensionOf(file.name);
  if (!allowedExtensions.includes(ext)) {
    return { ok: false, error: `“.${ext || "?"}” files aren’t supported here.` };
  }
  const extMime = EXT_MIME[ext];
  const mimeOk = extMime
    ? extMime.some((m) => m === file.type) || file.type === ""
    : allowedMimeTypes.some((m) => m === file.type);
  if (!mimeOk) {
    return { ok: false, error: "That file’s type doesn’t match its extension." };
  }
  return { ok: true };
}

export function validateLessonAsset(
  kind: LessonAssetKind,
  file: File,
  options?: { currentCount?: number }
): LessonAssetValidation {
  const name = sanitizeLessonFileName(file.name);
  if (!name) return { ok: false, error: "That file has no usable name." };

  switch (kind) {
    case "image": {
      const check = checkExtensionAndMime(
        file,
        ["jpg", "jpeg", "png", "webp", "gif"],
        COURSE_LESSON_IMAGE_MIME_TYPES
      );
      if (!check.ok) return check;
      if (file.size > COURSE_LESSON_IMAGE_MAX_BYTES) {
        return {
          ok: false,
          error: `Image is ${formatFileSize(file.size)} — max ${formatFileSize(COURSE_LESSON_IMAGE_MAX_BYTES)}.`,
        };
      }
      return { ok: true };
    }
    case "attachment": {
      const check = checkExtensionAndMime(
        file,
        [
          "pdf",
          "docx",
          "pptx",
          "xlsx",
          "csv",
          "txt",
          "md",
          "zip",
          "png",
          "jpg",
          "jpeg",
          "webp",
        ],
        COURSE_LESSON_ATTACHMENT_MIME_TYPES
      );
      if (!check.ok) return check;
      if (file.size > COURSE_LESSON_ATTACHMENT_MAX_BYTES) {
        return {
          ok: false,
          error: `${name} is ${formatFileSize(file.size)} — max ${formatFileSize(COURSE_LESSON_ATTACHMENT_MAX_BYTES)}.`,
        };
      }
      if (
        options?.currentCount !== undefined &&
        options.currentCount >= COURSE_LESSON_ATTACHMENT_MAX_COUNT
      ) {
        return {
          ok: false,
          error: `Limit reached — remove a file to add another (${COURSE_LESSON_ATTACHMENT_MAX_COUNT} max).`,
        };
      }
      return { ok: true };
    }
    case "caption": {
      const check = checkExtensionAndMime(file, ["vtt", "srt"], [
        "text/vtt",
        "text/plain",
        "application/octet-stream",
        "",
      ]);
      if (!check.ok) return check;
      if (file.size > COURSE_LESSON_CAPTION_MAX_BYTES) {
        return {
          ok: false,
          error: `Caption file is ${formatFileSize(file.size)} — max ${formatFileSize(COURSE_LESSON_CAPTION_MAX_BYTES)}.`,
        };
      }
      return { ok: true };
    }
    case "thumbnail": {
      const check = checkExtensionAndMime(
        file,
        ["jpg", "jpeg", "png", "webp"],
        COURSE_LESSON_THUMBNAIL_MIME_TYPES
      );
      if (!check.ok) return check;
      if (file.size > COURSE_LESSON_THUMBNAIL_MAX_BYTES) {
        return {
          ok: false,
          error: `Thumbnail is ${formatFileSize(file.size)} — max ${formatFileSize(COURSE_LESSON_THUMBNAIL_MAX_BYTES)}.`,
        };
      }
      return { ok: true };
    }
  }
}

/**
 * Convert SubRip to WebVTT so both inputs upload as .vtt.
 * Handles CRLF, BOM, index lines, and comma decimal separators.
 */
export function srtToVtt(srt: string): string {
  const body = srt.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const cues = body
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n").filter((line) => line.trim() !== "");
      if (lines.length === 0) return "";
      let timeLineIndex = lines.findIndex((line) => line.includes("-->"));
      if (timeLineIndex === -1) return "";
      const times = lines[timeLineIndex]
        .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")
        .trim();
      const textLines = lines.slice(timeLineIndex + 1);
      if (textLines.length === 0) return "";
      return [times, ...textLines].join("\n");
    })
    .filter(Boolean);
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}

/** True when a caption file's contents already look like WebVTT. */
export function isWebVtt(contents: string): boolean {
  return /^\uFEFF?\s*WEBVTT/.test(contents);
}

export interface LessonImageDimensions {
  width: number;
  height: number;
}

/**
 * Downscale oversized images through a canvas (never upscaling).
 * GIFs pass through untouched to preserve animation frames.
 */
export async function downscaleLessonImage(
  file: File,
  maxDimension: number = COURSE_LESSON_IMAGE_MAX_DIMENSION
): Promise<{ file: File; dimensions: LessonImageDimensions }> {
  if (file.type === "image/gif") {
    const dimensions = await readImageDimensions(file);
    return { file, dimensions };
  }
  const dimensions = await readImageDimensions(file);
  const largest = Math.max(dimensions.width, dimensions.height);
  if (largest <= maxDimension) return { file, dimensions };

  const scale = maxDimension / largest;
  const targetWidth = Math.round(dimensions.width * scale);
  const targetHeight = Math.round(dimensions.height * scale);

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) return { file, dimensions };
  context.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, file.type, 0.85)
  );
  if (!blob) return { file, dimensions };
  return {
    file: new File([blob], file.name, { type: file.type }),
    dimensions: { width: targetWidth, height: targetHeight },
  };
}

export function readImageDimensions(
  file: File
): Promise<LessonImageDimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn’t read that image."));
    };
    image.src = url;
  });
}

export interface LessonAssetUploadResult {
  /** Stable storage path (placeholder: an object URL kept in memory). */
  src: string;
  sizeBytes: number;
  mimeType: string;
  sanitizedName: string;
}

export interface LessonAssetUploadOptions {
  onProgress?: (fraction: number) => void;
}

/**
 * Placeholder upload: validates nothing (callers validate first),
 * simulates network progress, and resolves with an object URL as the
 * src so the UI is fully walkable before storage exists. Swap the body
 * for a real storage upload without touching any caller.
 */
export function uploadLessonAssetPlaceholder(
  file: File,
  options: LessonAssetUploadOptions = {}
): Promise<LessonAssetUploadResult> {
  const { onProgress } = options;
  return new Promise((resolve, reject) => {
    let fraction = 0;
    const started = Date.now();
    const totalMs = 600 + Math.min(2400, file.size / (256 * 1024)) * 1000;
    const tick = () => {
      const elapsed = Date.now() - started;
      fraction = Math.min(1, elapsed / totalMs);
      onProgress?.(fraction);
      if (fraction < 1) {
        window.setTimeout(tick, 90);
        return;
      }
      try {
        resolve({
          src: URL.createObjectURL(file),
          sizeBytes: file.size,
          mimeType: file.type,
          sanitizedName: sanitizeLessonFileName(file.name),
        });
      } catch (err) {
        reject(err instanceof Error ? err : new Error("Upload failed"));
      }
    };
    tick();
  });
}
