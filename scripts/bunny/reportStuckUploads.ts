/**
 * Lists lesson_video_resources rows stuck in 'pending' longer than the
 * given window (default 2 hours) — i.e. a row was minted but no Bunny
 * webhook ever advanced it, so the upload never reached Bunny's encoder.
 *
 * Usage: pnpm dlx tsx scripts/bunny/reportStuckUploads.ts [hours]
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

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

const url = process.env.NEXT_PUBLIC_SAAS_SUPABASE_URL;
const serviceKey = process.env.SAAS_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SAAS_SUPABASE_URL or SAAS_SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const hours = Number(process.argv[2] ?? 2);
if (!Number.isFinite(hours) || hours <= 0) {
  console.error("Invalid hours argument:", process.argv[2]);
  process.exit(1);
}

const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase
  .from("lesson_video_resources")
  .select(
    "id, lesson_id, bunny_video_id, status, created_at, updated_at"
  )
  .eq("status", "pending")
  .lt("updated_at", cutoff)
  .order("updated_at", { ascending: true });

if (error) {
  console.error("Query failed:", error.message);
  process.exit(1);
}

if (!data?.length) {
  console.log(`No rows stuck in 'pending' for more than ${hours}h. All clear.`);
  process.exit(0);
}

console.log(`Found ${data.length} stuck row(s) (pending, updated before ${cutoff}):\n`);
for (const row of data) {
  console.log(
    [
      `row_id=${row.id}`,
      `lesson_id=${row.lesson_id}`,
      `bunny_video_id=${row.bunny_video_id}`,
      `created=${row.created_at}`,
      `updated=${row.updated_at}`,
    ].join("  ")
  );
}
