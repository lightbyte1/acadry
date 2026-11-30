import { DashboardZoneLayout } from "@/components/studio/layouts/DashboardZoneLayout";
import { PlatformSwitcher } from "@/components/studio/platforms/PlatformSwitcher";
import StudioTenantSidebarUserProfile from "@/components/studio/sidebars/StudioTenantSidebarUserProfile";
import type { SidebarConfig } from "@/components/ui/nav-main";
import {
  Activity,
  Award,
  Banknote,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  Film,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  Megaphone,
  MessageSquare,
  Newspaper,
  Palette,
  Plug,
  Radio,
  Receipt,
  Search,
  Settings,
  Star,
  Tag,
  UserCog,
  Users,
} from "lucide-react";

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; tenantSlug: string }>;
}) {
  const { locale, tenantSlug } = await params;
  const base = `/${locale}/dashboard/platforms/${tenantSlug}`;

  // Pages that aren't built yet are listed with ` whole
  // product structure is visible. Remove the flag as each page ships.
  const sidebar: SidebarConfig = {
    styles: { "--sidebar-width": "16rem" },
    header: <PlatformSwitcher currentTenantSlug={tenantSlug} />,
    groups: [
      {
        title: "",
        items: [
          {
            title: "Overview",
            icon: <LayoutDashboard />,
            url: base,
            exactMatch: true,
          },
          {
            title: "Analytics",
            icon: <BarChart3 />,
            url: `${base}/analytics`,
          },
        ],
      },
      {
        title: "Teach",
        items: [
          { title: "Courses", icon: <BookOpen />, url: `${base}/courses` },
          {
            title: "Media library",
            icon: <Film />,
            url: `${base}/media`,
          },
          {
            title: "Assessments",
            icon: <ClipboardCheck />,
            url: `${base}/assessments`,
          },
          {
            title: "Certificates",
            icon: <Award />,
            url: `${base}/certificates`,
          },
          {
            title: "Live sessions",
            icon: <Radio />,
            url: `${base}/live`,
          },
        ],
      },
      {
        title: "Audience",
        items: [
          {
            title: "Students",
            icon: <Users />,
            url: `${base}/students`,
          },
          {
            title: "Enrollments",
            icon: <GraduationCap />,
            url: `${base}/enrollments`,
          },
          {
            title: "Cohorts",
            icon: <Layers />,
            url: `${base}/cohorts`,
          },
          {
            title: "Messages",
            icon: <MessageSquare />,
            url: `${base}/messages`,
          },
          {
            title: "Reviews",
            icon: <Star />,
            url: `${base}/reviews`,
          },
        ],
      },
      {
        title: "Sales",
        items: [
          {
            title: "Orders",
            icon: <Receipt />,
            url: `${base}/orders`,
          },
          {
            title: "Coupons",
            icon: <Tag />,
            url: `${base}/coupons`,
          },
          {
            title: "Payouts",
            icon: <Banknote />,
            url: `${base}/payouts`,
          },
        ],
      },
      {
        title: "Marketing",
        items: [
          {
            title: "Campaigns",
            icon: <Mail />,
            url: `${base}/campaigns`,
          },
          {
            title: "Affiliates",
            icon: <Megaphone />,
            url: `${base}/affiliates`,
          },
        ],
      },
      {
        title: "Website",
        items: [
          {
            title: "Pages",
            icon: <LayoutTemplate />,
            url: `${base}/website/pages`,
          },
          {
            title: "Appearance",
            icon: <Palette />,
            url: `${base}/website/appearance`,
          },
          {
            title: "Blog",
            icon: <Newspaper />,
            url: `${base}/website/blog`,
          },
          {
            title: "Domains",
            icon: <Globe />,
            url: `${base}/website/domains`,
          },
          {
            title: "SEO and metadata",
            icon: <Search />,
            url: `${base}/website/seo`,
          },
        ],
      },
      {
        title: "Team",
        items: [
          {
            title: "Members and roles",
            icon: <UserCog />,
            url: `${base}/team`,
          },
          {
            title: "Activity log",
            icon: <Activity />,
            url: `${base}/team/activity`,
          },
        ],
      },
    ],
    footerGroups: [
      {
        title: "",
        items: [
          {
            title: "Billing and plan",
            icon: <CreditCard />,
            url: `${base}/billing`,
          },
          {
            title: "Integrations",
            icon: <Plug />,
            url: `${base}/integrations`,
          },
          {
            title: "Settings",
            icon: <Settings />,
            url: `${base}/settings`,
          },
        ],
      },
    ],
    footer: <StudioTenantSidebarUserProfile />,
  };

  return <DashboardZoneLayout config={sidebar}>{children}</DashboardZoneLayout>;
}
