"use client";

import { useAcademy } from "@/contexts/academy/AcademyContext";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { signOut } from "@/lib/server/auth/signOut";
import clsx from "clsx";
import { ChevronsUpDown, HelpCircle, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Separator } from "../ui/separator";

export default function Profile() {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;
  const { profile, user } = useDashboard();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!profile || !user) {
    return null;
  }

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" disabled>
        <AvatarImageCircle profile={profile} />
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <AvatarImageCircle profile={profile} />
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <AvatarImageCircle profile={profile} size="md" />
            <div className="flex flex-col">
              <span className="text-sm font-medium">
                {profile.full_name || "User"}
              </span>
              <small className="text-muted-foreground text-xs">
                {user.email}
              </small>
            </div>
          </div>
          <Button
            className="w-full border border-red-800 bg-red-900 text-red-400 hover:border-red-700 hover:bg-red-900 hover:text-red-600"
            onClick={() => signOut(locale)}
            size="sm"
          >
            <LogOut />
            Sign out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface ProfileAvatar {
  avatar_url?: string | null;
  full_name?: string | null;
}

export function AvatarImageCircle({
  profile,
  size = "sm",
}: {
  profile: ProfileAvatar;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <Avatar
      className={clsx({
        "h-8 w-8": size === "sm",
        "h-10 w-10": size === "md",
        "h-12 w-12": size === "lg",
      })}
    >
      <AvatarImage
        src={profile.avatar_url || undefined}
        alt={profile.full_name || "User"}
      />
      <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
        {profile.full_name
          ?.split(" ")
          .map((name: string) => name[0])
          .join("")}
      </AvatarFallback>
    </Avatar>
  );
}

export function SidebarUserNav() {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;
  const { user, profile } = useAcademy();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!profile || !user) return null;

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="lg"
        className="w-full justify-start gap-2"
        disabled
      >
        <AvatarImageCircle profile={profile} />
        <span className="truncate font-semibold">
          {profile.full_name || "User"}
        </span>
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 px-2!"
          size="lg"
        >
          <AvatarImageCircle profile={profile} />
          <span className="truncate font-medium">
            {profile.full_name || "User"}
          </span>
          <ChevronsUpDown className="text-muted-foreground ml-auto size-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-0" align="start" side="top">
        <div className="w-full p-2">
          <Button
            asChild
            variant="ghost"
            className="hover:bg-accent/10 flex w-full items-center justify-start gap-2 px-3 py-4 text-sm font-medium"
            size="sm"
          >
            <Link href="/dashboard/settings">
              <Settings className="size-4" />
              Settings
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="hover:bg-accent/10 flex w-full items-center justify-start gap-2 px-3 py-4 text-sm font-medium"
            size="sm"
          >
            <Link href="/dashboard/help">
              <HelpCircle className="size-4" />
              Help
            </Link>
          </Button>
        </div>
        <Separator />
        <div className="w-full px-2 py-3">
          <Button
            variant="ghost"
            className="flex w-full items-center justify-start gap-2 px-3 py-4 text-sm font-semibold text-red-500 hover:bg-red-600"
            size="sm"
            onClick={() => signOut(locale)}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
