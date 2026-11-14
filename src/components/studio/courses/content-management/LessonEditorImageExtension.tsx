"use client";

import { Node, mergeAttributes, type Editor } from "@tiptap/core";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImageOff, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/course-content/lessonContentLimits";
import {
  downscaleLessonImage,
  readImageDimensions,
  uploadLessonAssetPlaceholder,
  validateLessonAsset,
} from "@/lib/course-content/lessonAssetUpload";

/** Files being uploaded, keyed by node uploadId (not serializable in attrs). */
const pendingLessonImageFiles = new Map<string, File>();

/** Fired by the slash menu's Image item to trigger the hidden file input. */
export const LESSON_IMAGE_PICK_EVENT = "course-lesson-image-pick";

export function rememberLessonImageFile(uploadId: string, file: File) {
  pendingLessonImageFiles.set(uploadId, file);
}

export function forgetLessonImageFile(uploadId: string) {
  pendingLessonImageFiles.delete(uploadId);
}

interface LessonImageNodeAttrs {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  uploadId: string | null;
  uploadState: "uploading" | "error" | null;
  uploadProgress: number;
}

/** Patch attrs on the image node carrying this uploadId. */
export function updateLessonImageNode(
  editor: Editor,
  uploadId: string,
  patch: Partial<LessonImageNodeAttrs>
): boolean {
  let found = false;
  editor.commands.command(({ tr }) => {
    tr.doc.descendants((node, pos) => {
      if (node.type.name !== "lessonImage") return true;
      if (node.attrs.uploadId !== uploadId) return true;
      tr.setNodeMarkup(pos, undefined, {
        ...node.attrs,
        ...patch,
      });
      found = true;
      return false;
    });
    return found;
  });
  return found;
}

/** Insert an image node in the uploading state and kick off the upload. */
export async function insertLessonImageUpload(
  editor: Editor,
  file: File
): Promise<{ ok: boolean; error?: string }> {
  const validation = validateLessonAsset("image", file);
  if (!validation.ok) return { ok: false, error: validation.error };

  const uploadId = crypto.randomUUID();
  rememberLessonImageFile(uploadId, file);

  // Downscale oversized images before any preview/upload work.
  let prepared: File;
  let width: number | null = null;
  let height: number | null = null;
  try {
    const result = await downscaleLessonImage(file);
    prepared = result.file;
    width = result.dimensions.width;
    height = result.dimensions.height;
    rememberLessonImageFile(uploadId, prepared);
  } catch {
    prepared = file;
    try {
      const dims = await readImageDimensions(file);
      width = dims.width;
      height = dims.height;
    } catch {
      /* dims stay null; the fallback UI still renders */
    }
  }

  const previewUrl = URL.createObjectURL(prepared);
  const inserted = editor
    .chain()
    .focus()
    .insertContent({
      type: "lessonImage",
      attrs: {
        src: previewUrl,
        alt: "",
        width,
        height,
        uploadId,
        uploadState: "uploading",
        uploadProgress: 0,
      } satisfies LessonImageNodeAttrs,
    })
    .run();
  if (!inserted) {
    URL.revokeObjectURL(previewUrl);
    forgetLessonImageFile(uploadId);
    return { ok: false, error: "Couldn’t insert that image." };
  }

  void uploadLessonAssetPlaceholder(prepared, {
    onProgress: (fraction) => {
      updateLessonImageNode(editor, uploadId, {
        uploadProgress: fraction,
      });
    },
  })
    .then((result) => {
      // Swap the temporary preview for the upload's own object URL.
      URL.revokeObjectURL(previewUrl);
      updateLessonImageNode(editor, uploadId, {
        src: result.src,
        uploadState: null,
        uploadProgress: 1,
      });
    })
    .catch(() => {
      updateLessonImageNode(editor, uploadId, {
        uploadState: "error",
      });
    })
    .finally(() => {
      forgetLessonImageFile(uploadId);
    });

  return { ok: true };
}

function LessonImageNodeView(props: NodeViewProps) {
  const attrs = props.node.attrs as LessonImageNodeAttrs;
  const { uploadId, uploadState } = attrs;
  const [src, setSrc] = useState(attrs.src);
  const [broken, setBroken] = useState(false);
  const lastSrcRef = useRef(attrs.src);

  useEffect(() => {
    if (attrs.src !== lastSrcRef.current) {
      lastSrcRef.current = attrs.src;
      setSrc(attrs.src);
      setBroken(false);
    }
  }, [attrs.src]);

  const retry = useCallback(() => {
    if (!uploadId) return;
    const file = pendingLessonImageFiles.get(uploadId);
    const editor = props.editor;
    if (!file) {
      updateLessonImageNode(editor, uploadId, { uploadState: "error" });
      return;
    }
    rememberLessonImageFile(uploadId, file);
    updateLessonImageNode(editor, uploadId, {
      uploadState: "uploading",
      uploadProgress: 0,
    });
    void uploadLessonAssetPlaceholder(file, {
      onProgress: (fraction) => {
        updateLessonImageNode(editor, uploadId, {
          uploadProgress: fraction,
        });
      },
    })
      .then((result) => {
        updateLessonImageNode(editor, uploadId, {
          src: result.src,
          uploadState: null,
          uploadProgress: 1,
        });
      })
      .catch(() => {
        updateLessonImageNode(editor, uploadId, { uploadState: "error" });
      })
      .finally(() => forgetLessonImageFile(uploadId));
  }, [uploadId, props.editor]);

  const cancel = useCallback(() => {
    props.deleteNode();
  }, [props]);

  if (uploadState === "uploading") {
    return (
      <NodeViewWrapper className="lesson-notes-image my-3">
        <div
          className="border-border bg-muted/40 flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-5"
          role="status"
          aria-label={`Uploading image${
            attrs.alt ? ` “${attrs.alt}”` : ""
          }`}
        >
          {src && (
            <img
              src={src}
              alt=""
              width={attrs.width ?? undefined}
              height={attrs.height ?? undefined}
              className="max-h-40 rounded opacity-60"
            />
          )}
          <div className="flex w-full max-w-xs items-center gap-2">
            <Progress
              value={Math.round(attrs.uploadProgress * 100)}
              className="h-1 flex-1"
              aria-label="Upload progress"
            />
            <span className="text-muted-foreground w-9 shrink-0 text-right text-xs tabular-nums">
              {Math.round(attrs.uploadProgress * 100)}%
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={cancel}
            className="text-muted-foreground h-7 text-xs"
          >
            <X /> Cancel
          </Button>
        </div>
      </NodeViewWrapper>
    );
  }

  if (uploadState === "error") {
    return (
      <NodeViewWrapper className="lesson-notes-image my-3">
        <div
          className="border-destructive/40 bg-destructive/5 flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-5"
          role="alert"
        >
          <ImageOff className="text-muted-foreground size-5" />
          <p className="text-sm">Upload failed</p>
          {attrs.alt && (
            <p className="text-muted-foreground truncate text-xs">{attrs.alt}</p>
          )}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={retry}
              className="h-7 text-xs"
            >
              <RotateCcw /> Retry
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={cancel}
              className="text-muted-foreground h-7 text-xs"
            >
              <X /> Remove
            </Button>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  if (broken) {
    return (
      <NodeViewWrapper className="lesson-notes-image my-3">
        <div
          className="border-border bg-muted/40 flex items-center gap-2 rounded-lg border border-dashed px-4 py-3"
          role="img"
          aria-label={attrs.alt || "Broken image"}
        >
          <ImageOff className="text-muted-foreground size-4 shrink-0" />
          <span className="text-muted-foreground truncate text-xs">
            {attrs.alt || "Image unavailable"}
          </span>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="lesson-notes-image my-3">
      <img
        src={src}
        alt={attrs.alt ?? ""}
        width={attrs.width ?? undefined}
        height={attrs.height ?? undefined}
        loading="lazy"
        onError={() => setBroken(true)}
        className={cn(
          "max-w-full rounded-lg",
          props.selected && "ring-primary ring-2 ring-offset-1"
        )}
        data-selected={props.selected || undefined}
      />
    </NodeViewWrapper>
  );
}

export const LessonImage = Node.create({
  name: "lessonImage",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      width: { default: null, parseHTML: (el) => el.getAttribute("width") },
      height: { default: null, parseHTML: (el) => el.getAttribute("height") },
      uploadId: { default: null },
      uploadState: { default: null },
      uploadProgress: { default: 0 },
    };
  },

  parseHTML() {
    return [
      {
        tag: "img",
        getAttrs: (element) => {
          const el = element as HTMLImageElement;
          // Uploading/error placeholders never survive a round-trip.
          if (el.hasAttribute("data-upload-state")) return false;
          // Dims round-trip via the markdown title ("800x600").
          const title = el.getAttribute("title") ?? "";
          const dims = title.match(/^(\d+)x(\d+)$/);
          return {
            src: el.getAttribute("src") ?? "",
            alt: el.getAttribute("alt") ?? "",
            width: dims ? Number(dims[1]) : (el.getAttribute("width") || null),
            height: dims
              ? Number(dims[2])
              : (el.getAttribute("height") || null),
            uploadId: null,
            uploadState: null,
            uploadProgress: 0,
          };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as LessonImageNodeAttrs;
    return [
      "img",
      mergeAttributes(HTMLAttributes, {
        src: attrs.src,
        alt: attrs.alt ?? "",
        width: attrs.width ?? undefined,
        height: attrs.height ?? undefined,
        loading: "lazy",
        ...(attrs.uploadState
          ? { "data-upload-state": attrs.uploadState }
          : {}),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(LessonImageNodeView);
  },
});
