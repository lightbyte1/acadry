"use client";

import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function HistoryBackButton() {
  return (
    <PageHeader
      action={
        <Button onClick={() => window.history.back()} variant="ghost">
          <ArrowLeft /> Back
        </Button>
      }
    />
  );
}
