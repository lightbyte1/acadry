"use client";

import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import { useLessonDetail } from "@/hooks/queries/studio/courses/course-content";
import { lessonNotesToMarkdown } from "@/lib/course-content/lessonNotesMarkdown";

/** Parse "800x600" titles written by the studio editor. */
function titleDimensions(
  title: string | null | undefined
): { width?: number; height?: number } {
  const match = title?.match(/^(\d+)x(\d+)$/);
  if (!match) return {};
  return { width: Number(match[1]), height: Number(match[2]) };
}

/**
 * Placeholder: images uploaded in the studio editor currently resolve
 * to in-memory object URLs, which are dead by the time a student page
 * loads. When storage lands, src becomes a real path and this resolver
 * is unnecessary — until then it degrades broken blobs gracefully.
 */
function LessonNotesImage({
  src,
  alt,
  title,
}: {
  src?: string;
  alt?: string;
  title?: string;
}) {
  const { width, height } = titleDimensions(title);
  if (src?.startsWith("blob:")) {
    return (
      <span
        role="img"
        aria-label={alt || "Image unavailable"}
        className="border-border bg-muted/40 text-muted-foreground inline-flex max-w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs"
      >
        {alt || "Image unavailable"}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? ""}
      width={width}
      height={height}
      loading="lazy"
      className="mx-auto my-3 h-auto max-w-full rounded-lg"
    />
  );
}

interface AcademyLessonNotesProps {
  lessonId: string;
}

/**
 * Student-facing lesson notes. lessons.description stores GFM Markdown
 * (legacy HTML is normalized client-side); rendered here via
 * react-markdown + remark-gfm + remark-math — raw HTML never executes.
 */
export function AcademyLessonNotes({ lessonId }: AcademyLessonNotesProps) {
  const { data } = useLessonDetail(lessonId);
  const markdown = data?.description
    ? lessonNotesToMarkdown(data.description)
    : "";

  // KaTeX stylesheet for equations.
  useEffect(() => {
    void import("katex/dist/katex.min.css");
  }, []);

  if (!markdown.trim()) return null;

  return (
    <article
      aria-label="Lesson notes"
      className="prose-notes text-foreground max-w-none"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-6 mb-2 text-lg font-medium">{children}</h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-6 mb-2 text-lg font-medium">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 mb-1.5 text-base font-medium">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-3 mb-1 text-sm font-medium">{children}</h4>
          ),
          p: ({ children }) => (
            <p className="mb-3 text-sm leading-relaxed">{children}</p>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-primary underline underline-offset-2"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="mb-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="min-w-0">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-border mb-3 border-l-2 pl-3 text-sm text-muted-foreground">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isBlock = /language-/.test(className ?? "");
            if (isBlock) {
              return (
                <code className={`${className ?? ""} block font-mono text-xs`}>
                  {children}
                </code>
              );
            }
            return (
              <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-muted mb-3 overflow-x-auto rounded-lg p-3 text-xs">
              {children}
            </pre>
          ),
          hr: () => <hr className="border-border my-6 border-t" />,
          table: ({ children }) => (
            <div className="mb-3 overflow-x-auto">
              <table className="border-border w-full border-collapse text-sm tabular-nums">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-border border px-2 py-1.5 text-left font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-border border px-2 py-1.5">{children}</td>
          ),
          input: ({ type, checked, ...props }) =>
            type === "checkbox" ? (
              <input
                type="checkbox"
                checked={checked}
                readOnly
                className="accent-foreground mr-2 align-middle"
                {...props}
              />
            ) : null,
          img: ({ src, alt, title }) => (
            <LessonNotesImage
              src={typeof src === "string" ? src : undefined}
              alt={alt}
              title={title}
            />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
