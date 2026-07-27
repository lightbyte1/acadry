"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import Heading from "@/components/shared/Heading";
import { Button } from "@/components/ui/button";
import type { Database } from "@/types/supabase.types";
import Link from "next/link";

type TenantRow = Database["public"]["Tables"]["tenants"]["Row"];

function CheckIconThin({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function LinkGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M10 13a5 5 0 0 1 0-7l1-1a5 5 0 0 1 7 7l-1 1" />
      <path d="M14 11a5 5 0 0 1 0 7l-1 1a5 5 0 0 1-7-7l1-1" />
    </svg>
  );
}

export default function PlatformDoneStep({
  orgSlug,
  tenant,
}: {
  orgSlug: string;
  tenant: TenantRow | null;
}) {
  const t = useTranslations("platformCreation.doneStep");
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [dashboardNavigatingState, setDashboardNavigatingState] =
    useState(false);

  const subdomain = tenant?.subdomain ?? "";
  const host = subdomain ? `https://${subdomain}.acadry.com` : "—";

  const copyLink = async () => {
    if (!subdomain) return;
    try {
      await navigator.clipboard.writeText(`${subdomain}.acadry.com`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const goDashboard = () => {
    if (!tenant) return;
    setDashboardNavigatingState(true);
    router.push(`/dashboard/orgs/${orgSlug}/platforms/${tenant.slug}`);
  };

  if (!tenant) {
    return (
      <div className="flex w-full flex-col items-center gap-6 text-center">
        <Heading
          title={t("missing")}
          description={t("missingDescription")}
          placement="center"
          size="sm"
        />
        <Button type="button" variant="outline" className="rounded-full">
          {t("backToForm")}
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex w-full flex-col items-center gap-6 text-center">
      <div className="relative flex w-full flex-col items-center gap-4 text-center">
        <div
          className="border-border flex size-12 items-center justify-center rounded-full border bg-green-500/10 text-green-600 dark:text-green-500"
          aria-hidden
        >
          <CheckIconThin className="size-8" />
        </div>
        <Heading
          title={t("title")}
          description={t("description")}
          placement="center"
          size="sm"
        />
      </div>

      <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-full border px-4 py-2">
        <div className="text-muted-foreground flex min-w-0 items-center gap-2">
          <LinkGlyph />
          <Link href={host} className="text-sm">
            {host}
          </Link>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 shrink-0 rounded-full px-4 text-xs"
          onClick={copyLink}
        >
          {copied ? t("copied") : t("copy")}
        </Button>
      </div>

      <div className="flex w-full max-w-md flex-col gap-2">
        <Button
          type="button"
          className="w-full"
          onClick={goDashboard}
          disabled={dashboardNavigatingState}
        >
          {dashboardNavigatingState ? "Navigating..." : t("finish")}
        </Button>
      </div>
    </div>
  );
}
