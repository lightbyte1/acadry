import { ConnectionError } from "@/components/shared/ConnectionError";
import { setRequestLocale } from "next-intl/server";

export default async function ConnectionErrorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <ConnectionError />
    </div>
  );
}
