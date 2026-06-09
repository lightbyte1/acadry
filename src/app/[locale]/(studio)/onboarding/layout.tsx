import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CenterlizedPage>{children}</CenterlizedPage>;
}
