drop trigger if exists "trg_course_auto_owner" on "public"."courses";

drop trigger if exists "tenant_member_added" on "public"."tenant_profiles";

drop trigger if exists "tenant_member_delete" on "public"."tenant_profiles";

drop trigger if exists "tenant_member_insert" on "public"."tenant_profiles";

drop trigger if exists "tenant_member_removed" on "public"."tenant_profiles";

drop trigger if exists "tenants_after_delete" on "public"."tenants";

drop trigger if exists "tenants_after_insert" on "public"."tenants";

drop trigger if exists "tenants_after_update" on "public"."tenants";

drop policy "course_faqs_delete" on "public"."course_faqs";

drop policy "course_faqs_insert" on "public"."course_faqs";

drop policy "course_faqs_select" on "public"."course_faqs";

drop policy "course_faqs_update" on "public"."course_faqs";

drop policy "course_files_delete" on "public"."course_files";

drop policy "course_files_insert" on "public"."course_files";

drop policy "course_files_select" on "public"."course_files";

drop policy "course_files_update" on "public"."course_files";

drop policy "course_instructors_delete" on "public"."course_instructors";

drop policy "course_instructors_insert" on "public"."course_instructors";

drop policy "course_instructors_select" on "public"."course_instructors";

drop policy "course_instructors_update" on "public"."course_instructors";

drop policy "course_modules_delete" on "public"."course_modules";

drop policy "course_modules_insert" on "public"."course_modules";

drop policy "course_modules_select" on "public"."course_modules";

drop policy "course_modules_update" on "public"."course_modules";

drop policy "course_reviews_delete" on "public"."course_reviews";

drop policy "course_reviews_insert" on "public"."course_reviews";

drop policy "course_reviews_select" on "public"."course_reviews";

drop policy "courses_delete" on "public"."courses";

drop policy "courses_insert" on "public"."courses";

drop policy "courses_select" on "public"."courses";

drop policy "courses_update" on "public"."courses";

drop policy "enrollments_delete" on "public"."enrollments";

drop policy "enrollments_insert" on "public"."enrollments";

drop policy "enrollments_select" on "public"."enrollments";

drop policy "enrollments_update" on "public"."enrollments";

drop policy "lesson_progress_select_staff" on "public"."lesson_progress";

drop policy "lessons_delete" on "public"."lessons";

drop policy "lessons_insert" on "public"."lessons";

drop policy "lessons_select" on "public"."lessons";

drop policy "lessons_update" on "public"."lessons";

drop policy "org_memberships_delete" on "public"."organization_memberships";

drop policy "org_memberships_insert" on "public"."organization_memberships";

drop policy "org_memberships_select" on "public"."organization_memberships";

drop policy "org_memberships_update" on "public"."organization_memberships";

drop policy "organizations_select" on "public"."organizations";

drop policy "organizations_update" on "public"."organizations";

drop policy "tenant_profiles_delete" on "public"."tenant_profiles";

drop policy "tenant_profiles_insert" on "public"."tenant_profiles";

drop policy "tenant_profiles_select" on "public"."tenant_profiles";

drop policy "tenant_profiles_update" on "public"."tenant_profiles";

drop policy "tenants_delete" on "public"."tenants";

drop policy "tenants_insert" on "public"."tenants";

drop policy "tenants_select_staff" on "public"."tenants";

drop policy "tenants_update" on "public"."tenants";

drop policy "video_access_logs_select_instructor" on "public"."video_access_logs";

drop policy "video_tamper_events_select_instructor" on "public"."video_tamper_events";

alter table "public"."course_faqs" drop constraint "course_faqs_course_id_fkey";

alter table "public"."course_files" drop constraint "course_files_course_id_fkey";

alter table "public"."course_files" drop constraint "course_files_lesson_id_fkey";

alter table "public"."course_instructors" drop constraint "fk_course_instructors_course";

alter table "public"."course_instructors" drop constraint "fk_course_instructors_tenant_profile";

alter table "public"."course_modules" drop constraint "course_modules_course_id_fkey";

alter table "public"."course_reviews" drop constraint "course_reviews_course_id_fkey";

alter table "public"."courses" drop constraint "courses_tenant_id_fkey";

alter table "public"."enrollments" drop constraint "enrollments_course_id_fkey";

alter table "public"."enrollments" drop constraint "enrollments_tenant_id_fkey";

alter table "public"."lesson_progress" drop constraint "lesson_progress_enrollment_id_fkey";

alter table "public"."lesson_progress" drop constraint "lesson_progress_lesson_id_fkey";

alter table "public"."lessons" drop constraint "lessons_course_id_fkey";

alter table "public"."lessons" drop constraint "lessons_module_id_fkey";

alter table "public"."organization_memberships" drop constraint "organization_memberships_organization_id_fkey";

alter table "public"."tenant_profiles" drop constraint "tenant_memberships_tenant_id_fkey";

alter table "public"."tenants" drop constraint "tenants_organization_id_fkey";

alter table "public"."video_access_logs" drop constraint "video_access_logs_lesson_id_fkey";

alter table "public"."video_tamper_events" drop constraint "video_tamper_events_lesson_id_fkey";

alter table "public"."organizations" alter column "slug" set default public.generate_short_id(10);

alter table "public"."tenants" alter column "slug" set default public.generate_short_id(10);

alter table "public"."course_faqs" add constraint "course_faqs_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_faqs" validate constraint "course_faqs_course_id_fkey";

alter table "public"."course_files" add constraint "course_files_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_files" validate constraint "course_files_course_id_fkey";

alter table "public"."course_files" add constraint "course_files_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE SET NULL not valid;

alter table "public"."course_files" validate constraint "course_files_lesson_id_fkey";

alter table "public"."course_instructors" add constraint "fk_course_instructors_course" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_instructors" validate constraint "fk_course_instructors_course";

alter table "public"."course_instructors" add constraint "fk_course_instructors_tenant_profile" FOREIGN KEY (user_id, tenant_id) REFERENCES public.tenant_profiles(user_id, tenant_id) ON DELETE CASCADE not valid;

alter table "public"."course_instructors" validate constraint "fk_course_instructors_tenant_profile";

alter table "public"."course_modules" add constraint "course_modules_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_modules" validate constraint "course_modules_course_id_fkey";

alter table "public"."course_reviews" add constraint "course_reviews_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_reviews" validate constraint "course_reviews_course_id_fkey";

alter table "public"."courses" add constraint "courses_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."courses" validate constraint "courses_tenant_id_fkey";

alter table "public"."enrollments" add constraint "enrollments_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."enrollments" validate constraint "enrollments_course_id_fkey";

alter table "public"."enrollments" add constraint "enrollments_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."enrollments" validate constraint "enrollments_tenant_id_fkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_enrollment_id_fkey" FOREIGN KEY (enrollment_id) REFERENCES public.enrollments(id) ON DELETE CASCADE not valid;

alter table "public"."lesson_progress" validate constraint "lesson_progress_enrollment_id_fkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."lesson_progress" validate constraint "lesson_progress_lesson_id_fkey";

alter table "public"."lessons" add constraint "lessons_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."lessons" validate constraint "lessons_course_id_fkey";

alter table "public"."lessons" add constraint "lessons_module_id_fkey" FOREIGN KEY (module_id) REFERENCES public.course_modules(id) ON DELETE SET NULL not valid;

alter table "public"."lessons" validate constraint "lessons_module_id_fkey";

alter table "public"."organization_memberships" add constraint "organization_memberships_organization_id_fkey" FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE not valid;

alter table "public"."organization_memberships" validate constraint "organization_memberships_organization_id_fkey";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."tenant_profiles" validate constraint "tenant_memberships_tenant_id_fkey";

alter table "public"."tenants" add constraint "tenants_organization_id_fkey" FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE not valid;

alter table "public"."tenants" validate constraint "tenants_organization_id_fkey";

alter table "public"."video_access_logs" add constraint "video_access_logs_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."video_access_logs" validate constraint "video_access_logs_lesson_id_fkey";

alter table "public"."video_tamper_events" add constraint "video_tamper_events_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."video_tamper_events" validate constraint "video_tamper_events_lesson_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.can_view_course(p_course_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$SELECT EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = p_course_id AND c.status = 'active'
  ) OR public.is_course_staff(p_course_id) OR EXISTS (
    SELECT 1
    FROM public.courses c
    JOIN public.tenant_profiles tm
      ON tm.tenant_id = c.tenant_id
    WHERE c.id = p_course_id
      AND tm.user_id = auth.uid()
  );$function$
;

CREATE OR REPLACE FUNCTION public.create_organization_with_owner(org_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  new_org_id UUID;
BEGIN
  -- Create organization
  INSERT INTO organizations (name, owner_id)
  VALUES (org_name, auth.uid())
  RETURNING id INTO new_org_id;

  -- Create membership as owner
  INSERT INTO organization_memberships (
    organization_id,
    user_id,
    role
  )
  VALUES (
    new_org_id,
    auth.uid(),
    'owner'
  );

  RETURN new_org_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.decrement_org_members_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    UPDATE public.organizations org
    SET members_count = members_count - 1,
        updated_at = now()
    WHERE org.id = (SELECT organization_id FROM tenants WHERE id = OLD.tenant_id);
    RETURN OLD;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.decrement_tenant_members_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  UPDATE public.tenants
  SET members_count = GREATEST(members_count - 1, 0)
  WHERE id = OLD.tenant_id;

  RETURN OLD;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.increment_org_members_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    UPDATE public.organizations org
    SET members_count = members_count + 1,
        updated_at = now()
    WHERE org.id = (SELECT organization_id FROM tenants WHERE id = NEW.tenant_id);
    RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.increment_tenant_members_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  UPDATE public.tenants
  SET members_count = members_count + 1
  WHERE id = NEW.tenant_id;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$
;


  create policy "course_faqs_delete"
  on "public"."course_faqs"
  as permissive
  for delete
  to public
using (public.is_course_staff(course_id));



  create policy "course_faqs_insert"
  on "public"."course_faqs"
  as permissive
  for insert
  to public
with check (public.is_course_staff(course_id));



  create policy "course_faqs_select"
  on "public"."course_faqs"
  as permissive
  for select
  to public
using (public.can_view_course(course_id));



  create policy "course_faqs_update"
  on "public"."course_faqs"
  as permissive
  for update
  to public
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));



  create policy "course_files_delete"
  on "public"."course_files"
  as permissive
  for delete
  to public
using (public.is_course_staff(course_id));



  create policy "course_files_insert"
  on "public"."course_files"
  as permissive
  for insert
  to public
with check (public.is_course_staff(course_id));



  create policy "course_files_select"
  on "public"."course_files"
  as permissive
  for select
  to public
using (public.can_view_course(course_id));



  create policy "course_files_update"
  on "public"."course_files"
  as permissive
  for update
  to public
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));



  create policy "course_instructors_delete"
  on "public"."course_instructors"
  as permissive
  for delete
  to public
using (((public.is_course_owner(course_id) OR public.is_tenant_admin(tenant_id)) AND ((( SELECT count(*) AS count
   FROM public.course_instructors ci2
  WHERE ((ci2.course_id = course_instructors.course_id) AND (ci2.role = 'owner'::text))) > 1) OR (role <> 'owner'::text))));



  create policy "course_instructors_insert"
  on "public"."course_instructors"
  as permissive
  for insert
  to public
with check (((tenant_id = ( SELECT courses.tenant_id
   FROM public.courses
  WHERE (courses.id = course_instructors.course_id))) AND (public.is_course_owner(course_id) OR public.is_tenant_admin(tenant_id))));



  create policy "course_instructors_select"
  on "public"."course_instructors"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.course_instructors ci
  WHERE ((ci.course_id = course_instructors.course_id) AND (ci.user_id = auth.uid())))));



  create policy "course_instructors_update"
  on "public"."course_instructors"
  as permissive
  for update
  to public
using ((public.is_course_owner(course_id) OR public.is_tenant_admin(tenant_id)))
with check (((tenant_id = ( SELECT courses.tenant_id
   FROM public.courses
  WHERE (courses.id = course_instructors.course_id))) AND (public.is_course_owner(course_id) OR public.is_tenant_admin(tenant_id))));



  create policy "course_modules_delete"
  on "public"."course_modules"
  as permissive
  for delete
  to public
using (public.is_course_staff(course_id));



  create policy "course_modules_insert"
  on "public"."course_modules"
  as permissive
  for insert
  to public
with check (public.is_course_staff(course_id));



  create policy "course_modules_select"
  on "public"."course_modules"
  as permissive
  for select
  to public
using (public.can_view_course(course_id));



  create policy "course_modules_update"
  on "public"."course_modules"
  as permissive
  for update
  to public
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));



  create policy "course_reviews_delete"
  on "public"."course_reviews"
  as permissive
  for delete
  to public
using (((user_id = auth.uid()) OR public.is_course_staff(course_id)));



  create policy "course_reviews_insert"
  on "public"."course_reviews"
  as permissive
  for insert
  to public
with check (((user_id = auth.uid()) AND public.is_enrolled(course_id)));



  create policy "course_reviews_select"
  on "public"."course_reviews"
  as permissive
  for select
  to public
using (public.can_view_course(course_id));



  create policy "courses_delete"
  on "public"."courses"
  as permissive
  for delete
  to public
using ((public.is_tenant_admin(tenant_id) OR public.is_course_owner(id)));



  create policy "courses_insert"
  on "public"."courses"
  as permissive
  for insert
  to public
with check (public.is_tenant_staff(tenant_id));



  create policy "courses_select"
  on "public"."courses"
  as permissive
  for select
  to public
using (public.can_view_course(id));



  create policy "courses_update"
  on "public"."courses"
  as permissive
  for update
  to public
using ((public.is_tenant_staff(tenant_id) OR public.is_course_owner(id)))
with check ((public.is_tenant_staff(tenant_id) OR public.is_course_owner(id)));



  create policy "enrollments_delete"
  on "public"."enrollments"
  as permissive
  for delete
  to public
using (public.is_course_staff(course_id));



  create policy "enrollments_insert"
  on "public"."enrollments"
  as permissive
  for insert
  to public
with check (((user_id = auth.uid()) OR public.is_course_staff(course_id)));



  create policy "enrollments_select"
  on "public"."enrollments"
  as permissive
  for select
  to public
using (((user_id = auth.uid()) OR public.is_course_staff(course_id)));



  create policy "enrollments_update"
  on "public"."enrollments"
  as permissive
  for update
  to public
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));



  create policy "lesson_progress_select_staff"
  on "public"."lesson_progress"
  as permissive
  for select
  to public
using (public.is_lesson_staff(lesson_id));



  create policy "lessons_delete"
  on "public"."lessons"
  as permissive
  for delete
  to public
using (public.is_course_staff(course_id));



  create policy "lessons_insert"
  on "public"."lessons"
  as permissive
  for insert
  to public
with check (public.is_course_staff(course_id));



  create policy "lessons_select"
  on "public"."lessons"
  as permissive
  for select
  to public
using ((public.is_course_staff(course_id) OR (public.is_enrolled(course_id) AND (is_published = true)) OR ((is_preview = true) AND (is_published = true) AND public.can_view_course(course_id))));



  create policy "lessons_update"
  on "public"."lessons"
  as permissive
  for update
  to public
using (public.is_course_staff(course_id))
with check (public.is_course_staff(course_id));



  create policy "org_memberships_delete"
  on "public"."organization_memberships"
  as permissive
  for delete
  to public
using ((public.is_org_admin(organization_id) AND ((( SELECT count(*) AS count
   FROM public.organization_memberships om2
  WHERE ((om2.organization_id = organization_memberships.organization_id) AND (om2.role = 'owner'::text))) > 1) OR (role <> 'owner'::text))));



  create policy "org_memberships_insert"
  on "public"."organization_memberships"
  as permissive
  for insert
  to public
with check (public.is_org_admin(organization_id));



  create policy "org_memberships_select"
  on "public"."organization_memberships"
  as permissive
  for select
  to public
using (public.is_org_member(organization_id));



  create policy "org_memberships_update"
  on "public"."organization_memberships"
  as permissive
  for update
  to public
using (public.is_org_admin(organization_id))
with check (public.is_org_admin(organization_id));



  create policy "organizations_select"
  on "public"."organizations"
  as permissive
  for select
  to public
using (public.is_org_member(id));



  create policy "organizations_update"
  on "public"."organizations"
  as permissive
  for update
  to public
using (public.is_org_admin(id))
with check (public.is_org_admin(id));



  create policy "tenant_profiles_delete"
  on "public"."tenant_profiles"
  as permissive
  for delete
  to public
using ((public.is_tenant_admin(tenant_id) AND ((( SELECT count(*) AS count
   FROM public.tenant_profiles tp2
  WHERE ((tp2.tenant_id = tenant_profiles.tenant_id) AND (tp2.role = 'owner'::text))) > 1) OR (role <> 'owner'::text))));



  create policy "tenant_profiles_insert"
  on "public"."tenant_profiles"
  as permissive
  for insert
  to public
with check ((((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.tenants t
  WHERE ((t.id = tenant_profiles.tenant_id) AND (t.owner_id = auth.uid()))))) OR public.is_tenant_admin(tenant_id) OR ((user_id = auth.uid()) AND (role = 'member'::text))));



  create policy "tenant_profiles_select"
  on "public"."tenant_profiles"
  as permissive
  for select
  to public
using (((user_id = auth.uid()) OR public.is_tenant_staff(tenant_id)));



  create policy "tenant_profiles_update"
  on "public"."tenant_profiles"
  as permissive
  for update
  to public
using (((user_id = auth.uid()) OR public.is_tenant_admin(tenant_id)))
with check (((user_id = auth.uid()) OR public.is_tenant_admin(tenant_id)));



  create policy "tenants_delete"
  on "public"."tenants"
  as permissive
  for delete
  to public
using (((owner_id = auth.uid()) OR public.is_org_admin(organization_id)));



  create policy "tenants_insert"
  on "public"."tenants"
  as permissive
  for insert
  to public
with check (((owner_id = auth.uid()) AND public.is_org_admin(organization_id)));



  create policy "tenants_select_staff"
  on "public"."tenants"
  as permissive
  for select
  to public
using (public.is_tenant_staff(id));



  create policy "tenants_update"
  on "public"."tenants"
  as permissive
  for update
  to public
using (public.is_tenant_admin(id))
with check (public.is_tenant_admin(id));



  create policy "video_access_logs_select_instructor"
  on "public"."video_access_logs"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM ((public.lessons l
     JOIN public.courses c ON ((c.id = l.course_id)))
     JOIN public.tenant_profiles tp ON ((tp.tenant_id = c.tenant_id)))
  WHERE ((l.id = video_access_logs.lesson_id) AND (tp.user_id = auth.uid()) AND (tp.role = ANY (ARRAY['owner'::text, 'admin'::text, 'instructor'::text]))))));



  create policy "video_tamper_events_select_instructor"
  on "public"."video_tamper_events"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM ((public.lessons l
     JOIN public.courses c ON ((c.id = l.course_id)))
     JOIN public.tenant_profiles tp ON ((tp.tenant_id = c.tenant_id)))
  WHERE ((l.id = video_tamper_events.lesson_id) AND (tp.user_id = auth.uid()) AND (tp.role = ANY (ARRAY['owner'::text, 'admin'::text, 'instructor'::text]))))));


CREATE TRIGGER trg_course_auto_owner AFTER INSERT ON public.courses FOR EACH ROW EXECUTE FUNCTION public.fn_course_auto_owner();

CREATE TRIGGER tenant_member_added AFTER INSERT ON public.tenant_profiles FOR EACH ROW EXECUTE FUNCTION public.increment_tenant_members_count();

CREATE TRIGGER tenant_member_delete AFTER DELETE ON public.tenant_profiles FOR EACH ROW EXECUTE FUNCTION public.decrement_org_members_count();

CREATE TRIGGER tenant_member_insert AFTER INSERT ON public.tenant_profiles FOR EACH ROW EXECUTE FUNCTION public.increment_org_members_count();

CREATE TRIGGER tenant_member_removed AFTER DELETE ON public.tenant_profiles FOR EACH ROW EXECUTE FUNCTION public.decrement_tenant_members_count();

CREATE TRIGGER tenants_after_delete AFTER DELETE ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.organizations_decrement_tenants_count();

CREATE TRIGGER tenants_after_insert AFTER INSERT ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.organizations_increment_tenants_count();

CREATE TRIGGER tenants_after_update AFTER UPDATE OF organization_id ON public.tenants FOR EACH ROW EXECUTE FUNCTION public.organizations_adjust_tenants_count_on_update();

drop trigger if exists "on_auth_user_created" on "auth"."users";

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


