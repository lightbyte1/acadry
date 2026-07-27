"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAcademyContext } from "@/contexts/academy/AcademyContext";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";

function StudioWelcome() {
  const { profile } = useDashboard();
  return (
    <WelcomeContent
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
    />
  );
}

function AcademyWelcome() {
  const { profile } = useAcademyContext();
  return (
    <WelcomeContent
      fullName={profile.full_name}
      avatarUrl={profile.avatar_url}
    />
  );
}

function WelcomeContent({
  fullName,
  avatarUrl,
}: {
  fullName?: string | null;
  avatarUrl?: string | null;
}) {
  const initials =
    fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("") || "U";

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-8 sm:size-12">
        <AvatarImage src={avatarUrl || undefined} alt={fullName || "User"} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <small className="text-muted-foreground text-xs sm:text-sm">
          Welcome back,
        </small>
        <span className="text-md font-medium sm:text-2xl">
          {fullName ? `${fullName}` : ""}!
        </span>
      </div>
    </div>
  );
}

export default function ProfileWelcome({
  context,
}: {
  context: "studio" | "academy";
}) {
  if (context === "academy") return <AcademyWelcome />;
  return <StudioWelcome />;
}
