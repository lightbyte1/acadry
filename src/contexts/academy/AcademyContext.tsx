"use client";

import { Tenant } from "@/types/index.t";
import { Database } from "@/types/supabase.types";
import { createContext, ReactNode, useContext } from "react";

type TenantProfile = Database["public"]["Tables"]["tenant_profiles"]["Row"];

interface AcademyUser {
  id: string;
  email?: string;
}

interface AcademyContextType {
  user: AcademyUser;
  tenant: Tenant;
  profile: TenantProfile;
}

const AcademyContext = createContext<AcademyContextType | null>(null);

interface Props {
  children: ReactNode;
  user: AcademyUser;
  tenant: Tenant;
  profile: TenantProfile;
}

export default function AcademyContextProvider({
  children,
  user,
  tenant,
  profile,
}: Props) {
  return (
    <AcademyContext.Provider value={{ user, tenant, profile }}>
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademyContext() {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error("useAcademyContext must be used within AcademyProvider");
  }
  return ctx;
}
