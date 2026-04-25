"use client";

import { Organization } from "@/types/index.t";
import { ReactNode, createContext, useContext } from "react";

interface OrgContextType {
  org: Organization | null;
}

const OrgContext = createContext<OrgContextType | undefined>(undefined);

interface OrgProviderProps {
  children: ReactNode;
  org: Organization | null;
}

export function OrgProvider({ children, org }: OrgProviderProps) {
  return (
    <OrgContext.Provider value={{ org }}>{children}</OrgContext.Provider>
  );
}

export function useOrg(): OrgContextType {
  const context = useContext(OrgContext);

  if (!context) {
    return {
      org: null,
    };
  }

  return context;
}
