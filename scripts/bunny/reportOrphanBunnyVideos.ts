/**
 * One-time reconciliation report: lists videos that exist in the Bunny
 * Stream library but have NO row in lesson_video_resources — the orphans
 * created by the old client-side-insert flow.
 *
 * Read-only. Outputs a report; deletes nothing. Review manually.
 *
 * Usage: pnpm dlx tsx scripts/bunny/reportOrphanBunnyVideos.ts
 */
import { readFileSync } from "node:fs";

function loadEnvFile(path: string) {
  try {
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (m) {
        const value = (m[2] ?? "").trim().replace(/^["']|["']$/g, "");
        process.env[m[1]] ??= value;
      }
    }
  } catch {
    // no env file — rely on process env
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

async function main() {
  const url = process.env.NEXT_PUBLIC_SAAS_SUPABASE_URL;
  const serviceKey = process.env.SAAS_SUPABASE_SERVICE_ROLE_KEY;
  const libraryId = process.env.BUNNY_LIBRARY_ID;
  const apiKey = process.env.BUNNY_API_KEY;

  if (!url || !serviceKey || !libraryId || !apiKey) {
    console.error(
      "Missing one of: NEXT_PUBLIC_SAAS_SUPABASE_URL, SAAS_SUPABASE_SERVICE_ROLE_KEY, BUNNY_LIBRARY_ID, BUNNY_API_KEY"
    );
    process.exit(1);
  }

  async function fetchAllBunnyVideos(): Promise<
    { guid: string; title: string; dateUploaded?: string }[]
  > {
    const all: { guid: string; title: string; dateUploaded?: string }[] = [];
    let page = 1;

    for (;;) {
      const res = await fetch(
        `https://video.bunnycdn.com/library/${libraryId}/videos?page=${page}&itemsPerPage=100&orderBy=date`,
        {
          headers: {
            AccessKey: apiKey!,
            accept: "application/json",
          },
        }
      );
      if (!res.ok) {
        throw new Error(
          `Bunny search failed (${res.status}): ${await res.text()}`
        );
      }
      const body = (await res.json()) as {
        items?: {
          videoGuid?: string;
          guid?: string;
          title?: string;
          dateUploaded?: string;
        }[];
        totalItems?: number;
      };
      const items = body.items ?? [];
      if (items.length === 0) break;
      for (const v of items) {
        const guid = v.videoGuid ?? v.guid;
        if (guid) {
          all.push({
            guid,
            title: v.title ?? "",
            dateUploaded: v.dateUploaded,
          });
        }
      }
      const total = body.totalItems ?? all.length;
      if (all.length >= total) break;
      page += 1;
    }

    return all;
  }

  async function fetchKnownVideoIds(): Promise<Set<string>> {
    const res = await fetch(
      `${url}/rest/v1/lesson_video_resources?select=bunny_video_id`,
      {
        headers: {
          apikey: serviceKey!,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!res.ok) {
      throw new Error(
        `Failed to read lesson_video_resources (${res.status}): ${await res.text()}`
      );
    }
    const rows = (await res.json()) as { bunny_video_id: string }[];
    return new Set(rows.map((r) => r.bunny_video_id));
  }

  let bunnyVideos: { guid: string; title: string; dateUploaded?: string }[];
  let known: Set<string>;
  try {
    [bunnyVideos, known] = await Promise.all([
      fetchAllBunnyVideos(),
      fetchKnownVideoIds(),
    ]);
  } catch (e) {
    console.error(
      "Report failed:",
      e instanceof Error ? e.message : e
    );
    process.exit(1);
  }

  const orphans = bunnyVideos.filter((v) => !known.has(v.guid));

  console.log(`Bunny library ${libraryId}: ${bunnyVideos.length} video(s)`);
  console.log(`lesson_video_resources rows: ${known.size}`);
  console.log(`Orphaned Bunny videos (no DB row): ${orphans.length}\n`);

  for (const orphan of orphans) {
    console.log(
      [
        `guid=${orphan.guid}`,
        `title="${orphan.title}"`,
        `uploaded=${orphan.dateUploaded ?? "?"}`,
      ].join("  ")
    );
  }
}

main();
