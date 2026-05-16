import CenterlizedPage from "@/components/layouts/CenterlizedPage";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CenterlizedPage>{children}</CenterlizedPage>;
}
