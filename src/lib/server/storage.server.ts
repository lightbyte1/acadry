"use server";

import { createServerClient } from "@/supabase/server";

export async function uploadAvatar(
  userId: string,
  tenantId: string,
  base64Data: string
): Promise<string> {
  const supabase = await createServerClient();

  const base64Pattern = /^data:image\/(\w+);base64,(.+)$/;
  const match = base64Data.match(base64Pattern);
  if (!match) throw new Error("Invalid base64 image data");

  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  const buffer = Buffer.from(match[2], "base64");
  const fileName = `${userId}/${tenantId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(fileName, buffer, {
      contentType: `image/${match[1]}`,
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data: publicUrl } = supabase.storage
    .from("avatars")
    .getPublicUrl(fileName);

  return publicUrl.publicUrl;
}
