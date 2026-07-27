import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BookOpenCheck, Upload, UserCog, UserPlus } from "lucide-react";

type ActivityType =
  | "enrollment"
  | "course_published"
  | "instructor_added"
  | "lesson_uploaded";

interface ActivityItem {
  id: string;
  actor: {
    id: string;
    full_name: string;
    avatar_url: string;
  };
  type: ActivityType;
  description: string;
  timestamp: string;
}

const activityConfig: Record<
  ActivityType,
  { icon: typeof UserPlus; label: string }
> = {
  enrollment: { icon: UserPlus, label: "Enrollment" },
  course_published: { icon: BookOpenCheck, label: "Published" },
  instructor_added: { icon: UserCog, label: "Instructor" },
  lesson_uploaded: { icon: Upload, label: "Upload" },
};

// mock data — swap for a query against enrollments / courses / course_instructors
// ordered by created_at desc
const mockActivity: ActivityItem[] = [
  {
    id: "1",
    actor: {
      id: "u1",
      full_name: "Sarah Ahmed",
      avatar_url: "",
    },
    type: "enrollment",
    description: 'Enrolled in "Intro to Web Design"',
    timestamp: "12m ago",
  },
  {
    id: "2",
    actor: {
      id: "u2",
      full_name: "Mohammed Fathy",
      avatar_url: "",
    },
    type: "course_published",
    description: '"Advanced TypeScript Patterns" was published',
    timestamp: "2h ago",
  },
  {
    id: "3",
    actor: {
      id: "u2",
      full_name: "Mohammed Fathy",
      avatar_url: "",
    },
    type: "lesson_uploaded",
    description: 'New lesson added to "UI Fundamentals"',
    timestamp: "5h ago",
  },
  {
    id: "4",
    actor: {
      id: "u3",
      full_name: "Nourhan Adel",
      avatar_url: "",
    },
    type: "instructor_added",
    description: "Joined as an instructor",
    timestamp: "1d ago",
  },
  {
    id: "5",
    actor: {
      id: "u4",
      full_name: "Omar Khaled",
      avatar_url: "",
    },
    type: "enrollment",
    description: 'Enrolled in "React from Scratch"',
    timestamp: "1d ago",
  },
  {
    id: "6",
    actor: {
      id: "u5",
      full_name: "Layla Hassan",
      avatar_url: "",
    },
    type: "enrollment",
    description: 'Enrolled in "Intro to Web Design"',
    timestamp: "2d ago",
  },
  {
    id: "7",
    actor: {
      id: "u2",
      full_name: "Mohammed Fathy",
      avatar_url: "",
    },
    type: "course_published",
    description: '"Database Design Basics" was published',
    timestamp: "3d ago",
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function ActivityTypeTag({ type }: { type: ActivityType }) {
  const { icon: Icon, label } = activityConfig[type];
  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="bg-muted flex size-5 items-center justify-center rounded-full">
        <Icon className="text-foreground size-3" />
      </span>
      <span className="text-muted-foreground text-sm">{label}</span>
    </div>
  );
}

export function StudioPlatformRecentActivityList({
  items = mockActivity,
}: {
  items?: ActivityItem[];
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Recent activity</CardTitle>
        <span className="text-muted-foreground text-sm">
          {items.length} {items.length === 1 ? "event" : "events"}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6">Actor</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="pr-6 text-right">When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="h-24 text-center">
                  <span className="text-muted-foreground text-sm">
                    No recent activity yet
                  </span>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-6">
                        <AvatarImage
                          src={item.actor.avatar_url}
                          alt={item.actor.full_name}
                        />
                        <AvatarFallback className="text-[10px] font-medium">
                          {getInitials(item.actor.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">
                        {item.actor.full_name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ActivityTypeTag type={item.type} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {item.description}
                  </TableCell>
                  <TableCell className="text-muted-foreground pr-6 text-right text-sm">
                    {item.timestamp}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
