import { createAdminClient } from "@/supabase/admin";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Bunny Stream webhook — the ONLY writer for status past 'pending'.
 *
 * Payload: { VideoLibraryId: number, VideoGuid: string, Status: number }
 * Bunny status codes (docs.bunny.net/stream/webhooks):
 *   0 Queued, 1 Processing, 2 Encoding, 3 Finished,
 *   4 Resolution finished, 5 Failed, 6-10 presigned/captions noise
 *
 * Signature v1: lowercase-hex HMAC-SHA256 of the exact raw body,
 * keyed by the library's Read-Only API key.
 */

const BUNNY_VIDEO_API = "https://video.bunnycdn.com/library";

type ResourceStatus = "pending" | "processing" | "ready" | "failed";

const STATUS_RANK: Record<ResourceStatus, number> = {
  pending: 0,
  processing: 1,
  ready: 2,
  failed: 2,
};

interface BunnyWebhookPayload {
  VideoLibraryId?: number;
  VideoGuid?: string;
  Status?: number;
}

interface BunnyVideoResponse {
  guid?: string;
  length?: number;
}

interface ResourcePatch {
  status: ResourceStatus;
  updated_at: string;
  error?: string;
  superseded_bunny_video_id?: null;
  thumbnail_path?: string;
  duration_seconds?: number;
}

function mapBunnyStatus(status: number): ResourceStatus | null {
  if (status <= 2) return "processing";
  if (status === 3) return "ready";
  if (status === 5) return "failed";
  return null;
}

function verifySignature(
  rawBody: string,
  signatureHeader: string | null,
  versionHeader: string | null,
  algorithmHeader: string | null
): boolean {
  if (!signatureHeader || versionHeader !== "v1" || algorithmHeader !== "hmac-sha256") {
    return false;
  }

  const secret = process.env.BUNNY_READ_ONLY_API_KEY;
  if (!secret) {
    console.error("[bunny-webhook] BUNNY_READ_ONLY_API_KEY is not set");
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, receivedBuf);
}

async function fetchVideoDuration(
  libraryId: string,
  videoGuid: string
): Promise<number | null> {
  const apiKey = process.env.BUNNY_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`${BUNNY_VIDEO_API}/${libraryId}/videos/${videoGuid}`, {
      headers: { AccessKey: apiKey },
    });
    if (!res.ok) return null;
    const video = (await res.json()) as BunnyVideoResponse;
    const seconds = Number(video.length ?? 0);
    return seconds > 0 ? Math.round(seconds) : null;
  } catch {
    return null;
  }
}

async function deleteSupersededVideo(libraryId: string, videoGuid: string) {
  const apiKey = process.env.BUNNY_API_KEY;
  if (!apiKey) return;

  try {
    const res = await fetch(`${BUNNY_VIDEO_API}/${libraryId}/videos/${videoGuid}`, {
      method: "DELETE",
      headers: { AccessKey: apiKey },
    });
    if (!res.ok) {
      console.error("[bunny-webhook] failed to delete superseded video:", videoGuid, res.status);
    }
  } catch (err) {
    console.error("[bunny-webhook] error deleting superseded video:", videoGuid, err);
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (
    !verifySignature(
      rawBody,
      req.headers.get("X-BunnyStream-Signature"),
      req.headers.get("X-BunnyStream-Signature-Version"),
      req.headers.get("X-BunnyStream-Signature-Algorithm")
    )
  ) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let payload: BunnyWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as BunnyWebhookPayload;
  } catch {
    return new NextResponse("Invalid payload", { status: 400 });
  }

  const { VideoGuid: videoGuid, VideoLibraryId: libraryId } = payload;
  if (!videoGuid) {
    return new NextResponse("Missing VideoGuid", { status: 400 });
  }

  const nextStatus = mapBunnyStatus(payload.Status ?? -1);
  if (!nextStatus) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const admin = await createAdminClient();
  const { data: resource } = await admin
    .from("lesson_video_resources")
    .select(
      "id, lesson_id, bunny_video_id, status, superseded_bunny_video_id"
    )
    .eq("bunny_video_id", videoGuid)
    .maybeSingle();

  if (!resource) {
    // Unknown guid (e.g. orphaned or foreign-library video) — acknowledge
    // so Bunny doesn't retry indefinitely.
    console.warn("[bunny-webhook] no resource row for guid:", videoGuid);
    return NextResponse.json({ ok: true, unknown: true });
  }

  // Out-of-order / duplicate delivery guard: only forward progress applies.
  const currentRank = STATUS_RANK[resource.status as ResourceStatus] ?? 0;
  const nextRank = STATUS_RANK[nextStatus];
  if (nextRank <= currentRank) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const now = new Date().toISOString();
  const patch: ResourcePatch = {
    status: nextStatus,
    updated_at: now,
  };

  if (nextStatus === "failed") {
    patch.error = `Bunny reported encoding failure (status ${payload.Status})`;
  }

  if (resource.superseded_bunny_video_id && nextRank >= STATUS_RANK.processing) {
    patch.superseded_bunny_video_id = null;
  }

  const { error: updateError } = await admin
    .from("lesson_video_resources")
    .update(patch)
    .eq("id", resource.id);

  if (updateError) {
    console.error("[bunny-webhook] update failed:", updateError.message);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  if (resource.superseded_bunny_video_id && libraryId) {
    void deleteSupersededVideo(String(libraryId), resource.superseded_bunny_video_id);
  }

  if (nextStatus === "ready") {
    const thumbnailPath = `${videoGuid}/thumbnail.jpg`;

    const durationSeconds = libraryId
      ? await fetchVideoDuration(String(libraryId), videoGuid)
      : null;

    const readyPatch: ResourcePatch = {
      status: "ready",
      updated_at: new Date().toISOString(),
      thumbnail_path: thumbnailPath,
    };
    if (durationSeconds !== null) {
      readyPatch.duration_seconds = durationSeconds;
    }

    const { error: readyError } = await admin
      .from("lesson_video_resources")
      .update(readyPatch)
      .eq("id", resource.id);

    if (readyError) {
      console.error("[bunny-webhook] ready-patch failed:", readyError.message);
    }

    if (durationSeconds !== null) {
      await admin
        .from("lessons")
        .update({ duration_seconds: durationSeconds })
        .eq("id", resource.lesson_id);
    }
  }

  return NextResponse.json({ ok: true });
}
