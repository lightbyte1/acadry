import { BrandHeader } from "@/components/shared/BrandHeader";
import PlanUpgrade from "@/components/shared/PlanUpgrade";
import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { OrgsSubItems } from "@/components/studio/orgs/OrgsSubItems";
import type { SidebarConfig } from "@/components/ui/nav-main";
import { Building2, CreditCard, Home, Settings } from "lucide-react";

export default function OverviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebar: SidebarConfig = {
    header: <BrandHeader />,
    groups: [
      {
        title: "Dashboard",
        items: [
          {
            title: "Home",
            icon: <Home />,
            url: "/dashboard",
            exactMatch: true,
          },
          {
            title: "Organizations",
            icon: <Building2 />,
            url: "/dashboard/orgs",
            subContent: <OrgsSubItems />,
          },
          {
            title: "Billing",
            icon: <CreditCard />,
            url: "/dashboard/billing",
          },
          {
            title: "Settings",
            icon: <Settings />,
            url: "/dashboard/settings",
          },
        ],
      },
    ],
    footer: <PlanUpgrade />,
  };

  return <DashboardZoneLayout config={sidebar}>{children}</DashboardZoneLayout>;
}
