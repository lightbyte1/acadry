import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseRecentActivityItem } from "@/lib/server/courses/courses.server";
import { UserPlus } from "lucide-react";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function formatTimestamp(ts: string | null): string {
  if (!ts) return "";
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function StudioCourseRecentActivityList({
  items,
}: {
  items: CourseRecentActivityItem[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {items.length === 0 ? (
          <div className="px-(--card-spacing) pb-(--card-spacing)">
            <p className="text-muted-foreground text-sm">
              No recent activity yet.
            </p>
          </div>
        ) : (
          <ul className="divide-border divide-y">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 px-(--card-spacing) py-3"
              >
                <Avatar size="sm">
                  <AvatarImage
                    src={item.user.avatar_url ?? ""}
                    alt={item.user.full_name}
                  />
                  <AvatarFallback>
                    {getInitials(item.user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="truncate text-sm font-medium">
                    {item.user.full_name}
                  </span>
                  <Badge variant="outline" className="shrink-0 gap-1">
                    <UserPlus className="size-3" />
                    enrolled
                  </Badge>
                </div>
                <span className="text-muted-foreground shrink-0 text-xs">
                  {formatTimestamp(item.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
