"use client";

import { Organization } from "@/types/index.t";
import { ReactNode, createContext, useContext } from "react";

interface OrgContextType {
  org: Organization;
}

const OrgContext = createContext<OrgContextType | undefined>(undefined);

interface OrgProviderProps {
  children: ReactNode;
  org: Organization;
}

export function OrgProvider({ children, org }: OrgProviderProps) {
  return <OrgContext.Provider value={{ org }}>{children}</OrgContext.Provider>;
}

export function useOrg(): OrgContextType {
  const context = useContext(OrgContext);

  if (!context) {
    throw new Error("useOrg must be used within an OrgProvider");
  }

  return context;
}
