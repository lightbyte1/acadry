import { Film } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { TOP_COURSES } from "./mock-data";
import { Panel, PanelDescription, PanelTitle } from "./panel";

export function OverviewTopCourses({ base }: { base: string }) {
  return (
    <Panel className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div className="grid gap-1">
          <PanelTitle>Top courses</PanelTitle>
          <PanelDescription>Ranked by revenue, last 30 days</PanelDescription>
        </div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
        >
          <Link href={`${base}/courses`}>View all</Link>
        </Button>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-muted-foreground h-8 text-xs font-normal">
                Course
              </TableHead>
              <TableHead className="text-muted-foreground h-8 text-right text-xs font-normal">
                Students
              </TableHead>
              <TableHead className="text-muted-foreground h-8 text-right text-xs font-normal">
                Revenue
              </TableHead>
              <TableHead className="text-muted-foreground h-8 w-36 text-xs font-normal">
                Completion
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TOP_COURSES.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="py-3">
                  <Link
                    href={`${base}/courses/${course.id}`}
                    className="flex items-center gap-3 no-underline hover:no-underline"
                  >
                    <span className="bg-muted text-subtle-foreground flex size-9 shrink-0 items-center justify-center rounded-lg border">
                      <Film className="size-4" />
                    </span>
                    <span className="grid min-w-0">
                      <span className="truncate text-[13px] leading-5 font-medium">
                        {course.title}
                      </span>
                      <span className="text-muted-foreground text-xs leading-4 font-normal">
                        {course.meta}
                      </span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="text-right text-[13px] tabular-nums">
                  {course.students.toLocaleString("en-US")}
                </TableCell>
                <TableCell className="text-right text-[13px] font-medium tabular-nums">
                  EGP {course.revenue.toLocaleString("en-US")}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Progress
                      value={course.completion}
                      className="[&_[data-slot=progress-indicator]]:bg-chart-2 h-1 w-16"
                    />
                    <span className="text-[13px] tabular-nums">
                      {course.completion}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Panel>
  );
}
