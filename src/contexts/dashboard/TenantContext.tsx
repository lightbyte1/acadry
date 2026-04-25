"use client";

import { Tenant } from "@/types/index.t";
import { ReactNode, createContext, useContext } from "react";

interface TenantContextType {
  tenant: Tenant | null;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

interface TenantProviderProps {
  children: ReactNode;
  tenant: Tenant | null;
}

export function TenantProvider({ children, tenant }: TenantProviderProps) {
  return (
    <TenantContext.Provider value={{ tenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextType {
  const context = useContext(TenantContext);

  if (!context) {
    return {
      tenant: null,
    };
  }

  return context;
}
