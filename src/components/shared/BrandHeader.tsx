import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";

export function BrandHeader() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild size="lg" className="hover:bg-transparent">
          <Link href="/dashboard">
            <div className="bg-foreground text-background flex aspect-square size-8 items-center justify-center rounded-md text-sm font-medium">
              A
            </div>
            <span className="font-medium">Acadry</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
