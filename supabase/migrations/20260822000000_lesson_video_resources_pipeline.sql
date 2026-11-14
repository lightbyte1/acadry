-- Lesson video resource pipeline: server-authoritative status tracking.
--
-- The row is created (status = 'pending') BEFORE any bytes move to Bunny
-- Stream. Only the Bunny webhook (server-to-server) may advance status
-- past 'pending'. This makes "Bunny has the video but our DB doesn't"
-- structurally impossible.

-- ── Rename table ─────────────────────────────────────────────────────
alter table public.lesson_video_sources rename to lesson_video_resources;

-- Constraints keep their creation-time names across a table rename.
-- Rename them to match the new table name for cleanliness.
alter table public.lesson_video_resources
  rename constraint lesson_video_sources_lesson_id_fkey
  to lesson_video_resources_lesson_id_fkey;

do $$
declare
  pk_name text;
begin
  select conname into pk_name
  from pg_constraint
  where conrelid = 'public.lesson_video_resources'::regclass
    and contype = 'p';

  if pk_name is not null then
    execute format(
      'alter table public.lesson_video_resources drop constraint %I',
      pk_name
    );
  end if;
end;
$$;

-- ── Surrogate PK + integrity constraints ─────────────────────────────
alter table public.lesson_video_resources
  add column id uuid not null default gen_random_uuid();

alter table public.lesson_video_resources
  add constraint lesson_video_resources_pkey primary key (id);

-- One active video per lesson (was implicitly unique as the old PK).
create unique index lesson_video_resources_lesson_id_key
  on public.lesson_video_resources (lesson_id);

-- Webhook deliveries can retry — upserts key off this column.
create unique index lesson_video_resources_bunny_video_id_key
  on public.lesson_video_resources (bunny_video_id);

-- ── Status pipeline columns ──────────────────────────────────────────
-- pending     : row minted, bytes not yet confirmed by Bunny webhook
-- processing  : Bunny reports queued/processing/encoding
-- ready       : encoding finished; duration/thumbnail populated
-- failed      : encoding failed; error populated
alter table public.lesson_video_resources
  add column status text not null default 'pending';

alter table public.lesson_video_resources
  add constraint lesson_video_resources_status_check
  check (status in ('pending', 'processing', 'ready', 'failed'));

alter table public.lesson_video_resources
  add column error text;

-- Populated by the Bunny webhook once encoding finishes; mirrored onto
-- lessons.duration_seconds for existing readers.
alter table public.lesson_video_resources
  add column duration_seconds integer;

alter table public.lesson_video_resources
  add column thumbnail_path text;

-- Set when a replace upload mints a new video over an existing row;
-- the webhook deletes the old Bunny video once the new one progresses.
alter table public.lesson_video_resources
  add column superseded_bunny_video_id text;

-- Existing rows were playing before this migration — mark them ready.
update public.lesson_video_resources set status = 'ready';

-- ── RLS (same non-self-referencing shape as before) ──────────────────
drop policy if exists "lesson_video_sources_select_staff"
  on public.lesson_video_resources;
drop policy if exists "lesson_video_sources_insert_staff"
  on public.lesson_video_resources;
drop policy if exists "lesson_video_sources_update_staff"
  on public.lesson_video_resources;
drop policy if exists "lesson_video_sources_delete_staff"
  on public.lesson_video_resources;

create policy "lesson_video_resources_select_staff"
on public.lesson_video_resources
for select
to authenticated
using (public.is_lesson_staff(lesson_id));

create policy "lesson_video_resources_insert_staff"
on public.lesson_video_resources
for insert
to authenticated
with check (public.is_lesson_staff(lesson_id));

create policy "lesson_video_resources_update_staff"
on public.lesson_video_resources
for update
to authenticated
using (public.is_lesson_staff(lesson_id))
with check (public.is_lesson_staff(lesson_id));

create policy "lesson_video_resources_delete_staff"
on public.lesson_video_resources
for delete
to authenticated
using (public.is_lesson_staff(lesson_id));

-- ── Realtime ─────────────────────────────────────────────────────────
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'lesson_video_resources'
  ) then
    alter publication supabase_realtime add table public.lesson_video_resources;
  end if;
end;
$$;
