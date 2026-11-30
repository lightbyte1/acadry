"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/lib/server/auth/signOut";
import { cn } from "@/lib/utils";
import clsx from "clsx";
import { HelpCircle, LogOut, Monitor, Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useParams } from "next/navigation";
import React from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProfileData {
  full_name?: string | null;
  avatar_url?: string | null;
  oauth_avatar_url?: string | null;
  email?: string | null;
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

export function ProfileAvatar({
  profile,
  size = "sm",
}: {
  profile: ProfileData;
  size?: "sm" | "md" | "lg";
}) {
  const initials = profile.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <Avatar
      className={clsx({
        "size-8": size === "sm",
        "size-10": size === "md",
        "size-12": size === "lg",
      })}
    >
      <AvatarImage
        src={profile.oauth_avatar_url || profile.avatar_url || ""}
        alt={profile.full_name || "User"}
      />
      <AvatarFallback
        className={cn(
          "bg-sidebar-primary text-sidebar-primary-foreground text-xs",
          !profile && "bg-sidebar-primary/40"
        )}
      >
        {profile ? <>{initials}</> : <Spinner className="text-muted" />}
      </AvatarFallback>
    </Avatar>
  );
}

// ─── Sign out dialog ──────────────────────────────────────────────────────────

function SignOutDialog({
  children,
  context,
  locale,
}: {
  children: React.ReactNode;
  context: "studio" | "academy";
  locale?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={(next) => !signingOut && setOpen(next)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="gap-4" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Sign out?</DialogTitle>
          <DialogDescription>
            {context === "academy"
              ? "Your courses and progress are saved. You can sign back in anytime."
              : "Your projects and settings are saved. You can sign back in anytime."}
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
            className="flex-1"
            onClick={async () => {
              setSigningOut(true);
              await signOut(locale);
              setSigningOut(false);
              setOpen(false);
            }}
          >
            {signingOut ? (
              <>
                <Spinner className="size-4" /> Signing out…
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

// ─── Theme toggle ─────────────────────────────────────────────────────────────

function ThemeToggleRow() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const modes = [
    { value: "system", icon: Monitor },
    { value: "light", icon: Sun },
    { value: "dark", icon: Moon },
  ] as const;

  return (
    <div className="flex items-center justify-between gap-4 px-2">
      <span className="text-sm font-medium">Theme</span>
      <div className="flex">
        {modes.map(({ value, icon: Icon }) => (
          <Button
            key={value}
            variant="ghost"
            size="icon"
            className={clsx(
              "size-8",
              mounted && theme === value && "bg-primary text-primary-foreground"
            )}
            disabled={!mounted}
            onClick={() => setTheme(value)}
          >
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
    </div>
  );
}

// ─── Popover content (shared) ─────────────────────────────────────────────────

function ProfilePopoverContent({
  profile,
  context,
  locale,
}: {
  profile: ProfileData;
  context: "studio" | "academy";
  locale?: string;
}) {
  return (
    <div className="flex flex-col">
      {/* User info */}
      <div className="flex items-center gap-3 p-3">
        <ProfileAvatar profile={profile} size="md" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">
            {profile.full_name || "User"}
          </span>
          <span className="text-muted-foreground truncate text-xs">
            {profile.email}
          </span>
        </div>
      </div>

      <Separator />

      {/* Nav links */}
      <div className="flex flex-col gap-0.5 p-2">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="justify-start gap-2"
        >
          <Link href="/dashboard/settings">
            <Settings className="size-4" /> Settings
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="justify-start gap-2"
        >
          <Link href="/dashboard/help">
            <HelpCircle className="size-4" /> Help
          </Link>
        </Button>
      </div>

      <Separator />

      {/* Theme + sign out */}
      <div className="flex flex-col gap-2 p-2">
        <ThemeToggleRow />
        <SignOutDialog context={context} locale={locale}>
          <Button variant="destructive" size="sm" className="w-full">
            <LogOut className="size-4" /> Sign out
          </Button>
        </SignOutDialog>
      </div>
    </div>
  );
}

// ─── Main export: two variants ────────────────────────────────────────────────

interface UserProfileProps {
  profile: ProfileData;
  variant: "avatar" | "sidebar";
  description?: string;
  context?: "studio" | "academy";
  className?: string;
}

export default function UserProfile({
  profile,
  description,
  variant,
  context = "academy",
  className,
}: UserProfileProps) {
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : undefined;

  const popover = (
    <PopoverContent
      className="mr-8 w-72 p-0"
      align="start"
      side={variant === "sidebar" ? "top" : "bottom"}
    >
      <ProfilePopoverContent
        profile={profile}
        context={context}
        locale={locale}
      />
    </PopoverContent>
  );

  // ── Avatar-only trigger (header / compact areas) ─────────────────────────
  if (variant === "avatar") {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <ProfileAvatar profile={profile} size="sm" />
          </Button>
        </PopoverTrigger>
        {popover}
      </Popover>
    );
  }

  // ── Sidebar trigger (avatar + full name) ─────────────────────────────────
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="lg"
          className={cn("cursor-pointer px-1!", className)}
          variant="ghost"
        >
          <ProfileAvatar profile={profile} size="sm" />
          <div className="flex flex-col">
            <span className="truncate text-sm font-medium">
              {profile?.full_name || "User"}
            </span>
            <span className="text-muted-foreground truncate text-start text-xs font-normal">
              {description}
            </span>
          </div>
        </Button>
      </PopoverTrigger>
      {popover}
    </Popover>
  );
}
