-- Course access is tenant-scoped. A user must have an active tenant_profiles
-- membership for the course tenant before any course data is visible.

do $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'course_instructors'
      and column_name = 'user_id'
  ) or not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'course_instructors'
      and column_name = 'tenant_id'
  ) then
    raise exception
      'course_instructors must contain user_id and tenant_id before applying the course access refactor';
  end if;
end;
$$;

-- Keep playback identifiers separate from the lesson metadata that tenant
-- members can read. RLS cannot conceal a single lessons column.
create table public.lesson_video_sources (
  lesson_id uuid primary key references public.lessons(id) on delete cascade,
  bunny_video_id text not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

alter table public.lesson_video_sources enable row level security;

insert into public.lesson_video_sources (lesson_id, bunny_video_id)
select id, bunny_video_id
from public.lessons
where nullif(trim(bunny_video_id), '') is not null;

alter table public.lessons drop column bunny_video_id;

create or replace function public.has_active_tenant_membership(
  p_tenant_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select p_user_id is not null
    and exists (
      select 1
      from public.tenant_profiles tp
      where tp.tenant_id = p_tenant_id
        and tp.user_id = p_user_id
        and tp.status = 'active'
    );
$function$;

create or replace function public.is_active_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.has_active_tenant_membership(p_tenant_id, auth.uid());
$function$;

create or replace function public.is_tenant_admin(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_active_tenant_member(p_tenant_id)
    and (
      exists (
        select 1
        from public.tenants t
        where t.id = p_tenant_id
          and t.owner_id = auth.uid()
      )
      or exists (
        select 1
        from public.tenant_profiles tp
        where tp.tenant_id = p_tenant_id
          and tp.user_id = auth.uid()
          and tp.status = 'active'
          and tp.role in ('owner', 'admin')
      )
      or public.is_org_admin((
        select t.organization_id
        from public.tenants t
        where t.id = p_tenant_id
      ))
    );
$function$;

create or replace function public.is_tenant_staff(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_active_tenant_member(p_tenant_id)
    and (
      exists (
        select 1
        from public.tenants t
        where t.id = p_tenant_id
          and t.owner_id = auth.uid()
      )
      or exists (
        select 1
        from public.tenant_profiles tp
        where tp.tenant_id = p_tenant_id
          and tp.user_id = auth.uid()
          and tp.status = 'active'
          and tp.role in ('owner', 'admin', 'instructor')
      )
      or public.is_org_admin((
        select t.organization_id
        from public.tenants t
        where t.id = p_tenant_id
      ))
    );
$function$;

create or replace function public.is_course_owner(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.courses c
    join public.course_instructors ci on ci.course_id = c.id
    where c.id = p_course_id
      and ci.user_id = auth.uid()
      and ci.role = 'owner'
      and public.is_active_tenant_member(c.tenant_id)
  );
$function$;

create or replace function public.is_course_staff(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.courses c
    where c.id = p_course_id
      and public.is_active_tenant_member(c.tenant_id)
      and (
        public.is_tenant_staff(c.tenant_id)
        or exists (
          select 1
          from public.course_instructors ci
          where ci.course_id = c.id
            and ci.user_id = auth.uid()
        )
      )
  );
$function$;

create or replace function public.can_manage_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_course_owner(p_course_id)
    or public.is_tenant_staff((
      select c.tenant_id
      from public.courses c
      where c.id = p_course_id
    ));
$function$;

create or replace function public.can_view_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.courses c
    where c.id = p_course_id
      and (
        public.is_course_staff(c.id)
        or (
          c.status = 'active'
          and public.is_active_tenant_member(c.tenant_id)
        )
      )
  );
$function$;

create or replace function public.is_enrolled(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.enrollments e
    join public.courses c on c.id = e.course_id
    where e.course_id = p_course_id
      and e.user_id = auth.uid()
      and e.status = 'active'
      and e.tenant_id = c.tenant_id
      and c.status = 'active'
      and public.is_active_tenant_member(c.tenant_id)
  );
$function$;

create or replace function public.is_lesson_staff(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_course_staff((
    select l.course_id
    from public.lessons l
    where l.id = p_lesson_id
  ));
$function$;

create or replace function public.can_view_lesson_outline(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.lessons l
    where l.id = p_lesson_id
      and (
        public.is_course_staff(l.course_id)
        or (
          l.is_published = true
          and public.can_view_course(l.course_id)
        )
      )
  );
$function$;

create or replace function public.can_access_lesson_content(p_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.lessons l
    where l.id = p_lesson_id
      and (
        public.is_course_staff(l.course_id)
        or (
          l.is_published = true
          and (
            public.is_enrolled(l.course_id)
            or (
              l.is_preview = true
              and public.can_view_course(l.course_id)
            )
          )
        )
      )
  );
$function$;

create or replace function public.lesson_matches_course(
  p_course_id uuid,
  p_module_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select p_module_id is null
    or exists (
      select 1
      from public.course_modules cm
      where cm.id = p_module_id
        and cm.course_id = p_course_id
    );
$function$;

create or replace function public.course_file_matches_lesson(
  p_course_id uuid,
  p_lesson_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select p_lesson_id is null
    or exists (
      select 1
      from public.lessons l
      where l.id = p_lesson_id
        and l.course_id = p_course_id
    );
$function$;

create or replace function public.can_access_course_file(p_file_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.course_files cf
    where cf.id = p_file_id
      and (
        public.is_course_staff(cf.course_id)
        or (
          cf.lesson_id is null
          and public.is_enrolled(cf.course_id)
        )
        or exists (
          select 1
          from public.lessons l
          where l.id = cf.lesson_id
            and l.course_id = cf.course_id
            and public.can_access_lesson_content(l.id)
        )
      )
  );
$function$;

create or replace function public.is_valid_enrollment(
  p_course_id uuid,
  p_tenant_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.courses c
    where c.id = p_course_id
      and c.tenant_id = p_tenant_id
      and c.status = 'active'
      and public.has_active_tenant_membership(c.tenant_id, p_user_id)
  );
$function$;

create or replace function public.is_valid_lesson_progress(
  p_lesson_id uuid,
  p_enrollment_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.enrollments e
    join public.lessons l on l.id = p_lesson_id
    join public.courses c on c.id = l.course_id
    where e.id = p_enrollment_id
      and e.course_id = l.course_id
      and e.user_id = p_user_id
      and e.status = 'active'
      and e.tenant_id = c.tenant_id
      and c.status = 'active'
      and l.is_published = true
      and public.has_active_tenant_membership(c.tenant_id, p_user_id)
  );
$function$;

create or replace function public.can_manage_course_instructors(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select public.is_course_owner(p_course_id)
    or public.is_tenant_admin((
      select c.tenant_id
      from public.courses c
      where c.id = p_course_id
    ));
$function$;

create or replace function public.is_last_course_owner(
  p_course_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.course_instructors ci
    where ci.course_id = p_course_id
      and ci.user_id = p_user_id
      and ci.role = 'owner'
  )
  and not exists (
    select 1
    from public.course_instructors ci
    where ci.course_id = p_course_id
      and ci.user_id <> p_user_id
      and ci.role = 'owner'
  );
$function$;

drop policy if exists "courses_select" on public.courses;
drop policy if exists "courses_insert" on public.courses;
drop policy if exists "courses_update" on public.courses;
drop policy if exists "courses_delete" on public.courses;

create policy "courses_select"
on public.courses
for select
to authenticated
using (public.can_view_course(id));

create policy "courses_insert"
on public.courses
for insert
to authenticated
with check (public.is_tenant_staff(tenant_id));

create policy "courses_update"
on public.courses
for update
to authenticated
using (public.can_manage_course(id))
with check (public.can_manage_course(id));

create policy "courses_delete"
on public.courses
for delete
to authenticated
using (public.can_manage_course(id));

drop policy if exists "course_modules_select" on public.course_modules;
drop policy if exists "course_modules_insert" on public.course_modules;
drop policy if exists "course_modules_update" on public.course_modules;
drop policy if exists "course_modules_delete" on public.course_modules;

create policy "course_modules_select"
on public.course_modules
for select
to authenticated
using (public.can_view_course(course_id));

create policy "course_modules_insert"
on public.course_modules
for insert
to authenticated
with check (public.is_course_staff(course_id));

create policy "course_modules_update"
on public.course_modules
for update
to authenticated
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));

create policy "course_modules_delete"
on public.course_modules
for delete
to authenticated
using (public.is_course_staff(course_id));

drop policy if exists "lessons_select" on public.lessons;
drop policy if exists "lessons_insert" on public.lessons;
drop policy if exists "lessons_update" on public.lessons;
drop policy if exists "lessons_delete" on public.lessons;

create policy "lessons_select"
on public.lessons
for select
to authenticated
using (public.can_view_lesson_outline(id));

create policy "lessons_insert"
on public.lessons
for insert
to authenticated
with check (
  public.is_course_staff(course_id)
  and public.lesson_matches_course(course_id, module_id)
);

create policy "lessons_update"
on public.lessons
for update
to authenticated
using (public.is_course_staff(course_id))
with check (
  public.is_course_staff(course_id)
  and public.lesson_matches_course(course_id, module_id)
);

create policy "lessons_delete"
on public.lessons
for delete
to authenticated
using (public.is_course_staff(course_id));

create policy "lesson_video_sources_select_staff"
on public.lesson_video_sources
for select
to authenticated
using (public.is_lesson_staff(lesson_id));

create policy "lesson_video_sources_insert_staff"
on public.lesson_video_sources
for insert
to authenticated
with check (public.is_lesson_staff(lesson_id));

create policy "lesson_video_sources_update_staff"
on public.lesson_video_sources
for update
to authenticated
using (public.is_lesson_staff(lesson_id))
with check (public.is_lesson_staff(lesson_id));

create policy "lesson_video_sources_delete_staff"
on public.lesson_video_sources
for delete
to authenticated
using (public.is_lesson_staff(lesson_id));

drop policy if exists "course_files_select" on public.course_files;
drop policy if exists "course_files_insert" on public.course_files;
drop policy if exists "course_files_update" on public.course_files;
drop policy if exists "course_files_delete" on public.course_files;

create policy "course_files_select"
on public.course_files
for select
to authenticated
using (public.can_access_course_file(id));

create policy "course_files_insert"
on public.course_files
for insert
to authenticated
with check (
  public.is_course_staff(course_id)
  and public.course_file_matches_lesson(course_id, lesson_id)
);

create policy "course_files_update"
on public.course_files
for update
to authenticated
using (public.is_course_staff(course_id))
with check (
  public.is_course_staff(course_id)
  and public.course_file_matches_lesson(course_id, lesson_id)
);

create policy "course_files_delete"
on public.course_files
for delete
to authenticated
using (public.is_course_staff(course_id));

drop policy if exists "course_faqs_select" on public.course_faqs;
drop policy if exists "course_faqs_insert" on public.course_faqs;
drop policy if exists "course_faqs_update" on public.course_faqs;
drop policy if exists "course_faqs_delete" on public.course_faqs;

create policy "course_faqs_select"
on public.course_faqs
for select
to authenticated
using (public.can_view_course(course_id));

create policy "course_faqs_insert"
on public.course_faqs
for insert
to authenticated
with check (public.is_course_staff(course_id));

create policy "course_faqs_update"
on public.course_faqs
for update
to authenticated
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));

create policy "course_faqs_delete"
on public.course_faqs
for delete
to authenticated
using (public.is_course_staff(course_id));

drop policy if exists "course_reviews_select" on public.course_reviews;
drop policy if exists "course_reviews_insert" on public.course_reviews;
drop policy if exists "course_reviews_update" on public.course_reviews;
drop policy if exists "course_reviews_delete" on public.course_reviews;

create policy "course_reviews_select"
on public.course_reviews
for select
to authenticated
using (public.can_view_course(course_id));

create policy "course_reviews_insert"
on public.course_reviews
for insert
to authenticated
with check (user_id = auth.uid() and public.is_enrolled(course_id));

create policy "course_reviews_update"
on public.course_reviews
for update
to authenticated
using (user_id = auth.uid() and public.is_enrolled(course_id))
with check (user_id = auth.uid() and public.is_enrolled(course_id));

create policy "course_reviews_delete"
on public.course_reviews
for delete
to authenticated
using (user_id = auth.uid() or public.is_course_staff(course_id));

drop policy if exists "course_instructors_select" on public.course_instructors;
drop policy if exists "course_instructors_insert" on public.course_instructors;
drop policy if exists "course_instructors_update" on public.course_instructors;
drop policy if exists "course_instructors_delete" on public.course_instructors;

create policy "course_instructors_select"
on public.course_instructors
for select
to authenticated
using (public.is_course_staff(course_id));

create policy "course_instructors_insert"
on public.course_instructors
for insert
to authenticated
with check (
  public.can_manage_course_instructors(course_id)
  and tenant_id = (
    select c.tenant_id
    from public.courses c
    where c.id = course_id
  )
  and public.has_active_tenant_membership(tenant_id, user_id)
);

create policy "course_instructors_update"
on public.course_instructors
for update
to authenticated
using (
  public.can_manage_course_instructors(course_id)
  and not public.is_last_course_owner(course_id, user_id)
)
with check (
  public.can_manage_course_instructors(course_id)
  and tenant_id = (
    select c.tenant_id
    from public.courses c
    where c.id = course_id
  )
  and public.has_active_tenant_membership(tenant_id, user_id)
);

create policy "course_instructors_delete"
on public.course_instructors
for delete
to authenticated
using (
  public.can_manage_course_instructors(course_id)
  and not public.is_last_course_owner(course_id, user_id)
);

drop policy if exists "enrollments_select" on public.enrollments;
drop policy if exists "enrollments_insert" on public.enrollments;
drop policy if exists "enrollments_update" on public.enrollments;
drop policy if exists "enrollments_delete" on public.enrollments;

create policy "enrollments_select"
on public.enrollments
for select
to authenticated
using (
  public.is_course_staff(course_id)
  or (
    user_id = auth.uid()
    and public.is_valid_enrollment(course_id, tenant_id, user_id)
  )
);

create policy "enrollments_insert"
on public.enrollments
for insert
to authenticated
with check (
  (user_id = auth.uid() or public.is_course_staff(course_id))
  and public.is_valid_enrollment(course_id, tenant_id, user_id)
);

create policy "enrollments_update"
on public.enrollments
for update
to authenticated
using (public.is_course_staff(course_id))
with check (public.is_valid_enrollment(course_id, tenant_id, user_id));

create policy "enrollments_delete"
on public.enrollments
for delete
to authenticated
using (public.is_course_staff(course_id));

drop policy if exists "Users can read their own progress" on public.lesson_progress;
drop policy if exists "Users can insert their own progress" on public.lesson_progress;
drop policy if exists "Users can update their own progress" on public.lesson_progress;
drop policy if exists "lesson_progress_select_staff" on public.lesson_progress;

create policy "lesson_progress_select"
on public.lesson_progress
for select
to authenticated
using (
  public.is_lesson_staff(lesson_id)
  or (
    user_id = auth.uid()
    and public.is_valid_lesson_progress(lesson_id, enrollment_id, user_id)
  )
);

create policy "lesson_progress_insert"
on public.lesson_progress
for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.is_valid_lesson_progress(lesson_id, enrollment_id, user_id)
);

create policy "lesson_progress_update"
on public.lesson_progress
for update
to authenticated
using (
  user_id = auth.uid()
  and public.is_valid_lesson_progress(lesson_id, enrollment_id, user_id)
)
with check (
  user_id = auth.uid()
  and public.is_valid_lesson_progress(lesson_id, enrollment_id, user_id)
);

drop policy if exists "video_access_logs_insert_own" on public.video_access_logs;
drop policy if exists "video_access_logs_select_instructor" on public.video_access_logs;
drop policy if exists "video_tamper_events_insert_own" on public.video_tamper_events;
drop policy if exists "video_tamper_events_select_instructor" on public.video_tamper_events;

create policy "video_access_logs_insert"
on public.video_access_logs
for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.can_access_lesson_content(lesson_id)
);

create policy "video_access_logs_select_staff"
on public.video_access_logs
for select
to authenticated
using (public.is_lesson_staff(lesson_id));

create policy "video_tamper_events_insert"
on public.video_tamper_events
for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.can_access_lesson_content(lesson_id)
);

create policy "video_tamper_events_select_staff"
on public.video_tamper_events
for select
to authenticated
using (public.is_lesson_staff(lesson_id));
