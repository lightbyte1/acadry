import { ReactNode } from "react";

interface CourseSectionProps {
  title: string;
  count: number;
  children: ReactNode;
}

export default function CourseSection({
  title,
  count,
  children,
}: CourseSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline gap-2">
        <h4 className="text-xl font-medium">{title}</h4>
        <span className="text-muted-foreground text-sm">({count})</span>
      </div>
      <div className="@container">
        <div className="grid w-full items-stretch gap-4 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4">
          {children}
        </div>
      </div>
    </section>
  );
}
