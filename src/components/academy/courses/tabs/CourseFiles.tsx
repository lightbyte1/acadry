import { Button } from "@/components/ui/button";
import { Download, File, FileText, FileVideo, Package } from "lucide-react";
import type { CourseFileRow } from "../types";

type CourseFile = CourseFileRow & { lesson?: { title: string } | null };

const FILE_ICONS: Record<string, React.ReactNode> = {
  pdf: <FileText className="size-4 text-red-500" />,
  doc: <FileText className="size-4 text-blue-500" />,
  zip: <Package className="size-4 text-amber-500" />,
  mp4: <FileVideo className="size-4 text-purple-500" />,
  other: <File className="text-muted-foreground size-4" />,
};

function FileRow({ file }: { file: CourseFile }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg">
          {FILE_ICONS[file.type]}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-muted-foreground text-xs">{file.size}</p>
        </div>
      </div>
      <Button variant="ghost" size="icon" className="shrink-0 rounded-full">
        <Download className="size-4" />
      </Button>
    </div>
  );
}

interface CourseFilesProps {
  files: CourseFile[];
  enrolled: boolean;
}

export default function CourseFiles({ files, enrolled }: CourseFilesProps) {
  const courseFiles = files.filter((f) => !f.lesson_id);
  const lessonFiles = files.filter((f) => f.lesson_id);

  // Group lesson files by lesson
  const byLesson = lessonFiles.reduce<Record<string, CourseFile[]>>(
    (acc, f) => {
      const key = f.lesson_id!;
      acc[key] = acc[key] ?? [];
      acc[key].push(f);
      return acc;
    },
    {}
  );

  if (!enrolled) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-muted-foreground font-medium">
          Enroll to access course files
        </p>
        <p className="text-muted-foreground text-sm">
          All course materials are available after enrollment
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Course-level files */}
      {courseFiles.length > 0 && (
        <section className="flex flex-col gap-1">
          <h2 className="text-muted-foreground mb-2 text-sm font-semibold tracking-wider uppercase">
            Course Resources
          </h2>
          <div className="divide-y">
            {courseFiles.map((f) => (
              <FileRow key={f.id} file={f} />
            ))}
          </div>
        </section>
      )}

      {/* Lesson-level files grouped */}
      {Object.keys(byLesson).length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-muted-foreground text-sm font-semibold tracking-wider uppercase">
            Lesson Materials
          </h2>
          {Object.entries(byLesson).map(([lessonId, lessonFileList]) => (
            <div key={lessonId} className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                {lessonFileList[0].lesson?.title}
              </p>
              <div className="divide-y">
                {lessonFileList.map((f) => (
                  <FileRow key={f.id} file={f} />
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
