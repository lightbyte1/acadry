"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { routing } from "@/i18n/routing";
import { createServerClient } from "@/supabase/server";

const OTP_RESEND_COOKIE = "otp_next_allowed_at";

export type SignOutResult = { error: false } | { error: true; message: string };

export async function signOut(locale?: string): Promise<SignOutResult> {
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { error: true, message: error.message };
  }

  const cookieStore = await cookies();
  cookieStore.delete(OTP_RESEND_COOKIE);

  const safeLocale =
    locale &&
    routing.locales.includes(locale as (typeof routing.locales)[number])
      ? locale
      : routing.defaultLocale;

  redirect(`/${safeLocale}/sign-in`);
}
