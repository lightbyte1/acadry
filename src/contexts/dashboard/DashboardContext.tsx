"use client";

import { SaaSUserProfile as UserProfile } from "@/types/index.t";
import { User } from "@supabase/supabase-js";
import { createContext, ReactNode, useContext } from "react";

interface DashboardContextType {
  user: User;
  profile: UserProfile;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

interface Props {
  children: ReactNode;
  user: User;
  profile: UserProfile;
}

export default function DashboardProvider({ children, user, profile }: Props) {
  return (
    <DashboardContext.Provider value={{ user, profile }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return {
    ...ctx,
  };
}
