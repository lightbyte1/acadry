import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Text } from "lucide-react";

interface CoursePreviewCardProps {
  className?: string;
}

export default function CoursePreviewCard({
  className,
}: CoursePreviewCardProps) {
  return (
    <Card
      className={cn(
        "flex h-full flex-col gap-0 overflow-hidden p-0",
        className
      )}
    >
      <div className="bg-foreground/10 flex h-[256px] w-full items-center justify-center border-b">
        <svg
          className="text-muted-foreground size-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.41a2.25 2.25 0 0 1 3.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
          />
        </svg>
      </div>

      <CardContent className="flex flex-1 flex-col gap-4 px-4 pb-4">
        <Input
          className="h-24 border-0 bg-transparent text-2xl! ring-0 outline-0 placeholder:text-2xl focus-visible:ring-0"
          placeholder="What is the Course Name?"
        />
        <div className="flex flex-col gap-2 px-2">
          <div className="flex items-center gap-4">
            <Label className="text-muted-foreground">
              <Text /> Category
            </Label>
            <Input className="border-0 bg-transparent ring-0 outline-0 focus-visible:ring-0"></Input>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
