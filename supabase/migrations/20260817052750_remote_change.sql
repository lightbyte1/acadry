-- Reconciles repo history with production: reproduces a change applied
-- directly to the remote database on 2026-08-17 05:27:50 UTC whose file
-- was never committed here. Already applied remotely — this file exists
-- so local environments reconstruct the same schema.

-- Unused standalone enum created in the dashboard.
do $$
begin
  if not exists (
    select 1 from pg_type
    where typname = 'course_status_enum'
      and typnamespace = 'public'::regnamespace
  ) then
    create type public.course_status_enum as enum ('draft', 'active');
  end if;
end;
$$;

-- Production's current select policy for lessons (replaces the
-- can_view_lesson_outline variant from earlier migrations).
drop policy if exists "lessons_select" on public.lessons;

create policy "lessons_select"
on public.lessons
for select
to authenticated
using (
  public.is_course_staff(course_id)
  or (
    is_published = true
    and public.can_view_course(course_id)
  )
);
