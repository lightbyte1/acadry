"use client";

import { useAcademy } from "@/contexts/academy/AcademyContext";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/lib/server/auth/signOut";
import clsx from "clsx";
import {
  ChevronsUpDown,
  HelpCircle,
  LogOut,
  Monitor,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useParams } from "next/navigation";
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Separator } from "../ui/separator";
import { SidebarMenuButton } from "../ui/sidebar";
import { Spinner } from "../ui/spinner";

export default function Profile() {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;
  const { profile, user } = useDashboard();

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
          <SignOutAlert locale={locale}>
            <Button
              className="w-full border border-red-800 bg-red-900 text-red-400 hover:border-red-700 hover:bg-red-900 hover:text-red-600"
              size="sm"
            >
              <LogOut />
              Sign out
            </Button>
          </SignOutAlert>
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
        src={profile.avatar_url || ""}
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

function SignOutAlert({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale?: string;
}) {
  const [signingOut, setSigningOut] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !signingOut && setOpen(next)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Sign out?!</DialogTitle>
          <DialogDescription>
            Your courses and progress are saved. You can sign back in anytime.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex w-full gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={signingOut} className="flex-1">
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              await signOut(locale);
              setSigningOut(false);
              setOpen(false);
            }}
            className="flex-1"
          >
            {signingOut ? (
              <>
                <Spinner className="size-4" /> Signing out..
              </>
            ) : (
              <>
                <LogOut className="size-4" /> Sign out
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ThemeToggleRow() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-between gap-4 pr-0 pb-2 pl-2">
        <span className="text-sm font-medium">Toggle Theme</span>
        <div className="flex gap-1">
          {[Monitor, Sun, Moon].map((Icon, i) => (
            <Button
              key={i}
              variant="ghost"
              size="icon"
              className="size-8"
              disabled
            >
              <Icon className="size-4" />
            </Button>
          ))}
        </div>
      </div>
    );
  }

  const modes = [
    { value: "system", icon: Monitor, label: "System" },
    { value: "light", icon: Sun, label: "Light" },
    { value: "dark", icon: Moon, label: "Dark" },
  ] as const;

  return (
    <div className="flex items-center justify-between gap-4 pr-0 pb-2 pl-2">
      <span className="text-sm font-medium">Toggle Theme</span>
      <div className="flex">
        {modes.map((mode) => {
          const isActive = theme === mode.value;
          const Icon = mode.icon;
          return (
            <Button
              key={mode.value}
              variant="ghost"
              size="icon"
              className={clsx(
                "size-8",
                isActive && "bg-accent text-accent-foreground"
              )}
              onClick={() => setTheme(mode.value)}
            >
              <Icon className="size-4" />
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function SidebarUserNav() {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;
  const { user, profile } = useAcademy();
  console.log(user, profile);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <SidebarMenuButton size="lg" className="cursor-pointer">
          <AvatarImageCircle profile={profile} />
          <span className="truncate font-medium">
            {profile.full_name || "User"}
          </span>
          <ChevronsUpDown className="text-muted-foreground ml-auto size-4 shrink-0" />
        </SidebarMenuButton>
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
          <ThemeToggleRow />
          <SignOutAlert locale={locale}>
            <Button
              variant="ghost"
              className="flex w-full items-center justify-start gap-2 px-3 py-4 text-sm font-semibold text-red-500 hover:bg-red-600"
              size="sm"
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </SignOutAlert>
        </div>
      </PopoverContent>
    </Popover>
  );
}
