"use client";

import CourseBreadcrumb from "@/components/academy/courses/CourseBreadcrumb";
import AcademySearchBar from "@/components/academy/layouts/AcademySearchBar";
import DashboardNotificationsButton from "@/components/shared/DashboardNotificationsButton";
import UserProfile from "@/components/shared/UserProfile";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { Bookmark, CircleHelp } from "lucide-react";
import { useParams } from "next/navigation";

export default function AcademyHeader() {
  const { profile, tenant } = useAcademyContext();
  const params = useParams<{ academySlug: string }>();

  return (
    <div className="flex max-h-12 min-h-12 items-center justify-between gap-4 px-8 py-8">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        {/* <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/t/${params.academySlug}/dashboard`}>Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {tenant?.name && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-medium">
                    {tenant.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb> */}
        <CourseBreadcrumb
          category="Ui/Ux Designing"
          courseTitle="Figma from A to Z"
        />
      </div>
      <div className="flex items-center gap-4">
        <AcademySearchBar />

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Bookmarked lessons">
            <Bookmark className="size-4.5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Help and support">
            <CircleHelp className="size-4.5" />
          </Button>
          <DashboardNotificationsButton />
        </div>

        <UserProfile profile={profile} variant="avatar" context="academy" />
      </div>
    </div>
  );
}
