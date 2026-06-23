import crypto from "crypto";

interface SignOptions {
  url: string;
  securityKey: string;
  expirationTime?: number;
  userIp?: string;
  isDirectory?: boolean;
  pathAllowed?: string;
}

export function signBunnyUrl({
  url,
  securityKey,
  expirationTime = 600,
  userIp = "",
  isDirectory = false,
  pathAllowed = "",
}: SignOptions): { url: string; expires: number } {
  const expires = Math.floor(Date.now() / 1000) + expirationTime;
  const parsedUrl = new URL(url);
  const params = parsedUrl.searchParams;

  let signaturePath = "";
  if (pathAllowed) {
    signaturePath = pathAllowed;
    params.set("token_path", signaturePath);
  } else {
    signaturePath = decodeURIComponent(parsedUrl.pathname);
  }

  const sorted = Array.from(params.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  let parameterData = "";
  let parameterDataUrl = "";
  for (const [key, value] of sorted) {
    if (!value) continue;
    if (parameterData) parameterData += "&";
    parameterData += `${key}=${value}`;
    parameterDataUrl += `&${key}=${encodeURIComponent(value)}`;
  }

  const hashableBase = `${securityKey}${signaturePath}${expires}${userIp}${parameterData}`;
  let token = crypto.createHash("sha256").update(hashableBase).digest("base64");
  token = token
    .replace(/\n/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");

  const signedUrl = isDirectory
    ? `${parsedUrl.protocol}//${parsedUrl.host}/bcdn_token=${token}${parameterDataUrl}&expires=${expires}${parsedUrl.pathname}`
    : `${parsedUrl.protocol}//${parsedUrl.host}${parsedUrl.pathname}?token=${token}${parameterDataUrl}&expires=${expires}`;

  return { url: signedUrl, expires };
}

export function getBunnyManifestUrl(videoId: string) {
  return `https://${process.env.BUNNY_CDN_HOSTNAME}/${videoId}/playlist.m3u8`;
}
