import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "lucide-react";
import type { Instructor } from "./types";

interface CourseInstructorProps {
  instructor: Instructor;
}

export default function CourseInstructor({
  instructor,
}: CourseInstructorProps) {
  const initials = instructor.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Avatar className="size-12">
          <AvatarImage
            src="https://api.dicebear.com/10.x/lorelei/svg?size=48&seed=ad984lbs"
            alt={instructor.name}
          />
          <AvatarFallback className="bg-muted text-sm font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <p className="text-muted-foreground text-xs leading-5">
            Published By
          </p>
          <h3 className="text-sm font-semibold">{instructor.name}</h3>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button size="lg">Contact</Button>
        <Button variant="ghost">
          <EllipsisVertical />
        </Button>
      </div>
    </div>
  );
}
