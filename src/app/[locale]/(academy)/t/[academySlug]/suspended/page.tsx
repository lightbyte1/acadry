"use client";

import { AlertTriangle } from "lucide-react";

export default function SuspendedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 text-center">
        <div className="bg-destructive/10 flex size-16 items-center justify-center rounded-full">
          <AlertTriangle className="text-destructive size-8" />
        </div>
        <h1 className="text-2xl font-bold">Account Suspended</h1>
        <p className="text-muted-foreground">
          Your access to this academy has been suspended. Please contact the academy administrator for more information.
        </p>
      </div>
    </div>
  );
}
