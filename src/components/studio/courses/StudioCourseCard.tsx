import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { Course } from "@/types/index.t";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";

export default function StudioCourseCard({
  title,
  slug,
  description,
  category,
  status,
  thumbnail_url,
}: Course) {
  const { tenantSlug } = useParams();

  const courseHref = `/dashboard/platforms/${tenantSlug}/courses/${slug}`;
  const statusLabel = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Draft";

  return (
    <Card className="flex h-full flex-col gap-4 overflow-hidden pt-0">
      <div className="bg-muted relative h-40 w-full shrink-0 overflow-hidden">
        {thumbnail_url ? (
          <Image
            src={thumbnail_url}
            alt={title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <ImageIcon className="text-muted-foreground size-8" />
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm"> {category}</span>
            <Badge variant="outline" className="shrink-0">
              {statusLabel}
            </Badge>
          </div>
          <div className="flex flex-col gap-1">
            <p className="line-clamp-2 text-lg leading-snug font-medium">
              {title}
            </p>
            <p className="text-muted-foreground line-clamp-2 text-sm">
              {description}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center">
          {/* <span className="text-muted-foreground text-sm">
            <User2 /> Created by <span>Yassin Mashaly</span>
          </span>
          ·{" "}
          <span className="text-muted-foreground text-sm">
            <User2 /> Created by <span>Yassin Mashaly</span>
          </span> */}
        </div>

        {/* <div className="flex items-center justify-between gap-2">
          <Item className="bg-accent gap-1!">
            <ItemHeader className="text-muted-foreground text-xs">
              Enrollments
            </ItemHeader>
            <ItemContent>
              <span className="flex items-center gap-1 text-2xl font-semibold">
                <Users className="size-5" /> 1,245
              </span>
            </ItemContent>
          </Item>
          <Item className="bg-accent gap-1!">
            <ItemHeader className="text-muted-foreground text-xs">
              Revenue
            </ItemHeader>
            <ItemContent>
              <span className="flex items-center gap-1 text-2xl font-semibold">
                <span className="">$</span>
                6,563
              </span>
            </ItemContent>
          </Item>
          <Item className="bg-accent gap-1!">
            <ItemHeader className="text-muted-foreground text-xs">
              Modules
            </ItemHeader>
            <ItemContent>
              <span className="flex items-center text-2xl font-semibold">
                17
              </span>
            </ItemContent>
          </Item>
        </div> */}
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-center gap-2">
          <Button asChild className="flex-1 shrink">
            <Link href={courseHref}>Manage</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
