import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

export function CourseHeader({
  title,
  backHref,
}: {
  title: string;
  backHref: string;
}) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild size="lg">
          <Link href={backHref}>
            <ArrowLeft className="size-4" />
            <span className="truncate font-medium">{title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
