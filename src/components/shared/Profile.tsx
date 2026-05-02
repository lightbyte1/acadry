"use client";

import { Spinner } from "@/components/ui/spinner";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { signOut } from "@/lib/server/auth/signOut";
import { useParams } from "next/navigation";
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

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
        <Avatar>
          <AvatarImage
            src={profile.avatar_url || undefined}
            alt={profile.full_name || "User"}
          />
          <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
            {/* {profile.full_name
              ?.split(" ")
              .map((name) => name[0])
              .join("")} */}
            <Spinner />
          </AvatarFallback>
        </Avatar>
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <Avatar>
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
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {profile.full_name || "User"}
          </span>
          <span className="text-muted-foreground text-sm">{user.email}</span>
          <Button
            variant="destructive"
            className="w-full"
            onClick={() => signOut(locale)}
          >
            Sign out
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
