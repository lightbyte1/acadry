drop extension if exists "pg_net";

create schema if not exists "tenant_*";


  create table "public"."course_faqs" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "question" text not null,
    "answer" text not null,
    "sort_order" integer not null default 0,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."course_faqs" enable row level security;


  create table "public"."course_files" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "lesson_id" uuid,
    "name" text not null,
    "type" text not null,
    "size" text,
    "url" text,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."course_files" enable row level security;


  create table "public"."course_instructors" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "role" text not null,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now(),
    "user_id" uuid not null,
    "tenant_id" uuid not null
      );


alter table "public"."course_instructors" enable row level security;


  create table "public"."course_modules" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "title" text not null,
    "sort_order" integer not null default 0,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."course_modules" enable row level security;


  create table "public"."course_reviews" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "user_id" uuid not null,
    "rating" integer not null,
    "body" text,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."course_reviews" enable row level security;


  create table "public"."courses" (
    "id" uuid not null default gen_random_uuid(),
    "tenant_id" uuid not null,
    "title" text not null,
    "status" text default 'draft'::text,
    "created_at" timestamp with time zone default now(),
    "description" text not null,
    "category" text not null,
    "price" numeric not null default 0,
    "thumbnail_url" text,
    "rate" numeric(3,2) default 0,
    "lessons_count" integer default 0,
    "level" text not null default ''::text,
    "price_currency" text not null default 'USD'::text,
    "slug" text
      );


alter table "public"."courses" enable row level security;


  create table "public"."enrollments" (
    "id" uuid not null default gen_random_uuid(),
    "user_id" uuid not null,
    "tenant_id" uuid not null,
    "course_id" uuid not null,
    "status" text default 'active'::text,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."enrollments" enable row level security;


  create table "public"."lesson_progress" (
    "id" uuid not null default gen_random_uuid(),
    "user_id" uuid not null,
    "lesson_id" uuid not null,
    "enrollment_id" uuid not null,
    "completed" boolean default false,
    "progress_seconds" integer default 0,
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."lesson_progress" enable row level security;


  create table "public"."lessons" (
    "id" uuid not null default gen_random_uuid(),
    "course_id" uuid not null,
    "title" text not null,
    "bunny_video_id" text not null,
    "duration_seconds" integer,
    "sort_order" integer default 0,
    "is_published" boolean default false,
    "module_id" uuid,
    "is_preview" boolean default false,
    "description" text
      );


alter table "public"."lessons" enable row level security;


  create table "public"."organization_memberships" (
    "id" uuid not null default gen_random_uuid(),
    "organization_id" uuid not null,
    "user_id" uuid not null,
    "role" text not null,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."organization_memberships" enable row level security;

CREATE OR REPLACE FUNCTION public.generate_short_id(length integer DEFAULT 10)
 RETURNS text
 LANGUAGE plpgsql
AS $function$
declare
  chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  result text := '';
  i int := 0;
  byte_val int;
  random_bytes bytea;
begin
  random_bytes := gen_random_bytes(length * 2);
  while length(result) < length loop
    byte_val := get_byte(random_bytes, i % (length * 2));
    if byte_val < 248 then
      result := result || substr(chars, (byte_val % 62) + 1, 1);
    end if;
    i := i + 1;
    if i >= length * 2 and length(result) < length then
      random_bytes := gen_random_bytes(length * 2);
      i := 0;
    end if;
  end loop;
  return result;
end;
$function$;


  create table "public"."organizations" (
    "id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "owner_id" uuid not null,
    "created_at" timestamp with time zone default now(),
    "members_count" integer not null default 1,
    "updated_at" timestamp with time zone default now(),
    "tenants_count" integer not null default 0,
    "slug" text not null default public.generate_short_id(10)
      );


alter table "public"."organizations" enable row level security;


  create table "public"."saas_profiles" (
    "id" uuid not null,
    "email" text,
    "full_name" text,
    "avatar_url" text,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now(),
    "bio" text,
    "username" text,
    "oauth_avatar_url" text
      );


alter table "public"."saas_profiles" enable row level security;


  create table "public"."tenant_profiles" (
    "user_id" uuid not null,
    "tenant_id" uuid not null,
    "role" text not null default 'member'::text,
    "created_at" timestamp with time zone default now(),
    "full_name" text,
    "avatar_url" text,
    "status" text not null default 'active'::text,
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."tenant_profiles" enable row level security;


  create table "public"."tenants" (
    "id" uuid not null default gen_random_uuid(),
    "organization_id" uuid not null,
    "name" text not null,
    "subdomain" text not null,
    "custom_domain" text,
    "owner_id" uuid not null,
    "created_at" timestamp with time zone default now(),
    "plan" text default 'free'::text,
    "status" text default 'active'::text,
    "billing_id" text,
    "members_count" integer not null default 1,
    "slug" text not null default public.generate_short_id(10)
      );


alter table "public"."tenants" enable row level security;


  create table "public"."video_access_logs" (
    "id" uuid not null default gen_random_uuid(),
    "user_id" uuid not null,
    "lesson_id" uuid not null,
    "ip_address" text,
    "user_agent" text,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."video_access_logs" enable row level security;


  create table "public"."video_tamper_events" (
    "id" uuid not null default gen_random_uuid(),
    "user_id" uuid not null,
    "lesson_id" uuid not null,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."video_tamper_events" enable row level security;

CREATE UNIQUE INDEX course_faqs_pkey ON public.course_faqs USING btree (id);

CREATE UNIQUE INDEX course_files_pkey ON public.course_files USING btree (id);

CREATE UNIQUE INDEX course_instructors_course_user_unique ON public.course_instructors USING btree (course_id, user_id);

CREATE UNIQUE INDEX course_instructors_pkey ON public.course_instructors USING btree (id);

CREATE UNIQUE INDEX course_modules_pkey ON public.course_modules USING btree (id);

CREATE UNIQUE INDEX course_reviews_pkey ON public.course_reviews USING btree (id);

CREATE UNIQUE INDEX course_reviews_user_id_course_id_key ON public.course_reviews USING btree (user_id, course_id);

CREATE UNIQUE INDEX courses_pkey ON public.courses USING btree (id);

CREATE UNIQUE INDEX enrollments_pkey ON public.enrollments USING btree (id);

CREATE UNIQUE INDEX enrollments_user_id_course_id_key ON public.enrollments USING btree (user_id, course_id);

CREATE INDEX idx_course_faqs_course ON public.course_faqs USING btree (course_id);

CREATE INDEX idx_course_files_course ON public.course_files USING btree (course_id);

CREATE INDEX idx_course_files_lesson ON public.course_files USING btree (lesson_id);

CREATE INDEX idx_course_instructors_course_id ON public.course_instructors USING btree (course_id);

CREATE INDEX idx_course_instructors_role ON public.course_instructors USING btree (role);

CREATE INDEX idx_course_modules_course ON public.course_modules USING btree (course_id);

CREATE INDEX idx_course_reviews_course ON public.course_reviews USING btree (course_id);

CREATE INDEX idx_courses_category ON public.courses USING btree (category);

CREATE UNIQUE INDEX idx_courses_slug ON public.courses USING btree (slug) WHERE (slug IS NOT NULL);

CREATE INDEX idx_courses_tenant ON public.courses USING btree (tenant_id);

CREATE INDEX idx_enrollments_course ON public.enrollments USING btree (course_id);

CREATE INDEX idx_enrollments_course_id ON public.enrollments USING btree (course_id);

CREATE INDEX idx_enrollments_user ON public.enrollments USING btree (user_id);

CREATE INDEX idx_enrollments_user_id ON public.enrollments USING btree (user_id);

CREATE INDEX idx_lesson_progress_enrollment ON public.lesson_progress USING btree (enrollment_id);

CREATE INDEX idx_lesson_progress_lesson ON public.lesson_progress USING btree (lesson_id);

CREATE INDEX idx_lesson_progress_user ON public.lesson_progress USING btree (user_id);

CREATE INDEX idx_lessons_course ON public.lessons USING btree (course_id);

CREATE INDEX idx_lessons_course_id ON public.lessons USING btree (course_id);

CREATE INDEX idx_lessons_module ON public.lessons USING btree (module_id);

CREATE INDEX idx_video_access_logs_lesson_id ON public.video_access_logs USING btree (lesson_id);

CREATE INDEX idx_video_access_logs_user_id ON public.video_access_logs USING btree (user_id);

CREATE UNIQUE INDEX lesson_progress_pkey ON public.lesson_progress USING btree (id);

CREATE UNIQUE INDEX lesson_progress_user_id_lesson_id_key ON public.lesson_progress USING btree (user_id, lesson_id);

CREATE UNIQUE INDEX lessons_pkey ON public.lessons USING btree (id);

CREATE UNIQUE INDEX organization_memberships_organization_id_user_id_key ON public.organization_memberships USING btree (organization_id, user_id);

CREATE UNIQUE INDEX organization_memberships_pkey ON public.organization_memberships USING btree (id);

CREATE UNIQUE INDEX organizations_pkey ON public.organizations USING btree (id);

CREATE UNIQUE INDEX organizations_slug_key ON public.organizations USING btree (slug);

CREATE UNIQUE INDEX saas_profiles_username_key ON public.saas_profiles USING btree (username);

CREATE UNIQUE INDEX tenant_memberships_pkey ON public.tenant_profiles USING btree (user_id, tenant_id);

CREATE UNIQUE INDEX tenant_memberships_unique ON public.tenant_profiles USING btree (tenant_id, user_id);

CREATE UNIQUE INDEX tenants_custom_domain_key ON public.tenants USING btree (custom_domain);

CREATE UNIQUE INDEX tenants_pkey ON public.tenants USING btree (id);

CREATE UNIQUE INDEX tenants_slug_key ON public.tenants USING btree (subdomain);

CREATE UNIQUE INDEX tenants_slug_key1 ON public.tenants USING btree (slug);

CREATE UNIQUE INDEX users_email_key ON public.saas_profiles USING btree (email);

CREATE UNIQUE INDEX users_pkey ON public.saas_profiles USING btree (id);

CREATE UNIQUE INDEX video_access_logs_pkey ON public.video_access_logs USING btree (id);

CREATE UNIQUE INDEX video_tamper_events_pkey ON public.video_tamper_events USING btree (id);

alter table "public"."course_faqs" add constraint "course_faqs_pkey" PRIMARY KEY using index "course_faqs_pkey";

alter table "public"."course_files" add constraint "course_files_pkey" PRIMARY KEY using index "course_files_pkey";

alter table "public"."course_instructors" add constraint "course_instructors_pkey" PRIMARY KEY using index "course_instructors_pkey";

alter table "public"."course_modules" add constraint "course_modules_pkey" PRIMARY KEY using index "course_modules_pkey";

alter table "public"."course_reviews" add constraint "course_reviews_pkey" PRIMARY KEY using index "course_reviews_pkey";

alter table "public"."courses" add constraint "courses_pkey" PRIMARY KEY using index "courses_pkey";

alter table "public"."enrollments" add constraint "enrollments_pkey" PRIMARY KEY using index "enrollments_pkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_pkey" PRIMARY KEY using index "lesson_progress_pkey";

alter table "public"."lessons" add constraint "lessons_pkey" PRIMARY KEY using index "lessons_pkey";

alter table "public"."organization_memberships" add constraint "organization_memberships_pkey" PRIMARY KEY using index "organization_memberships_pkey";

alter table "public"."organizations" add constraint "organizations_pkey" PRIMARY KEY using index "organizations_pkey";

alter table "public"."saas_profiles" add constraint "users_pkey" PRIMARY KEY using index "users_pkey";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_pkey" PRIMARY KEY using index "tenant_memberships_pkey";

alter table "public"."tenants" add constraint "tenants_pkey" PRIMARY KEY using index "tenants_pkey";

alter table "public"."video_access_logs" add constraint "video_access_logs_pkey" PRIMARY KEY using index "video_access_logs_pkey";

alter table "public"."video_tamper_events" add constraint "video_tamper_events_pkey" PRIMARY KEY using index "video_tamper_events_pkey";

alter table "public"."course_faqs" add constraint "course_faqs_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_faqs" validate constraint "course_faqs_course_id_fkey";

alter table "public"."course_files" add constraint "course_files_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_files" validate constraint "course_files_course_id_fkey";

alter table "public"."course_files" add constraint "course_files_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE SET NULL not valid;

alter table "public"."course_files" validate constraint "course_files_lesson_id_fkey";

alter table "public"."course_instructors" add constraint "course_instructors_course_user_unique" UNIQUE using index "course_instructors_course_user_unique";

alter table "public"."course_instructors" add constraint "course_instructors_role_check" CHECK ((role = ANY (ARRAY['owner'::text, 'instructor'::text, 'assistant'::text]))) not valid;

alter table "public"."course_instructors" validate constraint "course_instructors_role_check";

alter table "public"."course_instructors" add constraint "fk_course_instructors_course" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_instructors" validate constraint "fk_course_instructors_course";

alter table "public"."course_instructors" add constraint "fk_course_instructors_tenant_profile" FOREIGN KEY (user_id, tenant_id) REFERENCES public.tenant_profiles(user_id, tenant_id) ON DELETE CASCADE not valid;

alter table "public"."course_instructors" validate constraint "fk_course_instructors_tenant_profile";

alter table "public"."course_modules" add constraint "course_modules_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_modules" validate constraint "course_modules_course_id_fkey";

alter table "public"."course_reviews" add constraint "course_reviews_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."course_reviews" validate constraint "course_reviews_course_id_fkey";

alter table "public"."course_reviews" add constraint "course_reviews_rating_check" CHECK (((rating >= 1) AND (rating <= 5))) not valid;

alter table "public"."course_reviews" validate constraint "course_reviews_rating_check";

alter table "public"."course_reviews" add constraint "course_reviews_user_id_course_id_key" UNIQUE using index "course_reviews_user_id_course_id_key";

alter table "public"."courses" add constraint "courses_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."courses" validate constraint "courses_tenant_id_fkey";

alter table "public"."enrollments" add constraint "enrollments_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."enrollments" validate constraint "enrollments_course_id_fkey";

alter table "public"."enrollments" add constraint "enrollments_status_check" CHECK ((status = ANY (ARRAY['active'::text, 'expired'::text, 'refunded'::text]))) not valid;

alter table "public"."enrollments" validate constraint "enrollments_status_check";

alter table "public"."enrollments" add constraint "enrollments_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."enrollments" validate constraint "enrollments_tenant_id_fkey";

alter table "public"."enrollments" add constraint "enrollments_user_id_course_id_key" UNIQUE using index "enrollments_user_id_course_id_key";

alter table "public"."enrollments" add constraint "enrollments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."enrollments" validate constraint "enrollments_user_id_fkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_enrollment_id_fkey" FOREIGN KEY (enrollment_id) REFERENCES public.enrollments(id) ON DELETE CASCADE not valid;

alter table "public"."lesson_progress" validate constraint "lesson_progress_enrollment_id_fkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."lesson_progress" validate constraint "lesson_progress_lesson_id_fkey";

alter table "public"."lesson_progress" add constraint "lesson_progress_user_id_lesson_id_key" UNIQUE using index "lesson_progress_user_id_lesson_id_key";

alter table "public"."lessons" add constraint "lessons_course_id_fkey" FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE not valid;

alter table "public"."lessons" validate constraint "lessons_course_id_fkey";

alter table "public"."lessons" add constraint "lessons_module_id_fkey" FOREIGN KEY (module_id) REFERENCES public.course_modules(id) ON DELETE SET NULL not valid;

alter table "public"."lessons" validate constraint "lessons_module_id_fkey";

alter table "public"."organization_memberships" add constraint "organization_memberships_organization_id_fkey" FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE not valid;

alter table "public"."organization_memberships" validate constraint "organization_memberships_organization_id_fkey";

alter table "public"."organization_memberships" add constraint "organization_memberships_organization_id_user_id_key" UNIQUE using index "organization_memberships_organization_id_user_id_key";

alter table "public"."organization_memberships" add constraint "organization_memberships_role_check" CHECK ((role = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text]))) not valid;

alter table "public"."organization_memberships" validate constraint "organization_memberships_role_check";

alter table "public"."organization_memberships" add constraint "organization_memberships_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."organization_memberships" validate constraint "organization_memberships_user_id_fkey";

alter table "public"."organizations" add constraint "organizations_owner_id_fkey" FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE SET NULL not valid;

alter table "public"."organizations" validate constraint "organizations_owner_id_fkey";

alter table "public"."organizations" add constraint "organizations_slug_key" UNIQUE using index "organizations_slug_key";

alter table "public"."saas_profiles" add constraint "saas_profiles_username_key" UNIQUE using index "saas_profiles_username_key";

alter table "public"."saas_profiles" add constraint "users_email_key" UNIQUE using index "users_email_key";

alter table "public"."saas_profiles" add constraint "users_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."saas_profiles" validate constraint "users_id_fkey";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_role_check" CHECK ((role = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text, 'instructor'::text]))) not valid;

alter table "public"."tenant_profiles" validate constraint "tenant_memberships_role_check";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_status_check" CHECK ((status = ANY (ARRAY['active'::text, 'suspended'::text, 'banned'::text]))) not valid;

alter table "public"."tenant_profiles" validate constraint "tenant_memberships_status_check";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_tenant_id_fkey" FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE not valid;

alter table "public"."tenant_profiles" validate constraint "tenant_memberships_tenant_id_fkey";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_unique" UNIQUE using index "tenant_memberships_unique";

alter table "public"."tenant_profiles" add constraint "tenant_memberships_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."tenant_profiles" validate constraint "tenant_memberships_user_id_fkey";

alter table "public"."tenants" add constraint "tenants_custom_domain_key" UNIQUE using index "tenants_custom_domain_key";

alter table "public"."tenants" add constraint "tenants_organization_id_fkey" FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE not valid;

alter table "public"."tenants" validate constraint "tenants_organization_id_fkey";

alter table "public"."tenants" add constraint "tenants_owner_id_fkey" FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE SET NULL not valid;

alter table "public"."tenants" validate constraint "tenants_owner_id_fkey";

alter table "public"."tenants" add constraint "tenants_slug_key" UNIQUE using index "tenants_slug_key";

alter table "public"."tenants" add constraint "tenants_slug_key1" UNIQUE using index "tenants_slug_key1";

alter table "public"."video_access_logs" add constraint "video_access_logs_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."video_access_logs" validate constraint "video_access_logs_lesson_id_fkey";

alter table "public"."video_access_logs" add constraint "video_access_logs_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."video_access_logs" validate constraint "video_access_logs_user_id_fkey";

alter table "public"."video_tamper_events" add constraint "video_tamper_events_lesson_id_fkey" FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE not valid;

alter table "public"."video_tamper_events" validate constraint "video_tamper_events_lesson_id_fkey";

alter table "public"."video_tamper_events" add constraint "video_tamper_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."video_tamper_events" validate constraint "video_tamper_events_user_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.can_view_course(p_course_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT public.is_course_staff(p_course_id)
      OR public.is_enrolled(p_course_id)
      OR EXISTS (SELECT 1 FROM public.courses c WHERE c.id = p_course_id AND c.status = 'active');
$function$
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

CREATE OR REPLACE FUNCTION public.fn_course_auto_owner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$BEGIN
  INSERT INTO course_instructors (course_id, user_id, tenant_id, role)
  VALUES (NEW.id, auth.uid(), NEW.tenant_id, 'owner');
  RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.generate_short_id(length integer DEFAULT 10)
 RETURNS text
 LANGUAGE plpgsql
AS $function$
declare
  chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  result text := '';
  i int := 0;
  byte_val int;
  random_bytes bytea;
begin
  random_bytes := gen_random_bytes(length * 2);
  while length(result) < length loop
    byte_val := get_byte(random_bytes, i % (length * 2));
    if byte_val < 248 then
      result := result || substr(chars, (byte_val % 62) + 1, 1);
    end if;
    i := i + 1;
    if i >= length * 2 and length(result) < length then
      random_bytes := gen_random_bytes(length * 2);
      i := 0;
    end if;
  end loop;
  return result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.saas_profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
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

CREATE OR REPLACE FUNCTION public.is_course_owner(p_course_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.course_instructors ci
    WHERE ci.course_id = p_course_id AND ci.user_id = auth.uid() AND ci.role = 'owner'
  );
$function$
;

CREATE OR REPLACE FUNCTION public.is_course_staff(p_course_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.course_instructors ci
    WHERE ci.course_id = p_course_id AND ci.user_id = auth.uid()
  ) OR public.is_tenant_staff((SELECT tenant_id FROM public.courses WHERE id = p_course_id));
$function$
;

CREATE OR REPLACE FUNCTION public.is_enrolled(p_course_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.enrollments e WHERE e.course_id = p_course_id AND e.user_id = auth.uid() AND e.status = 'active');
$function$
;

CREATE OR REPLACE FUNCTION public.is_lesson_staff(p_lesson_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT public.is_course_staff((SELECT course_id FROM public.lessons WHERE id = p_lesson_id));
$function$
;

CREATE OR REPLACE FUNCTION public.is_org_admin(p_org_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = p_org_id AND o.owner_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.organization_memberships om WHERE om.organization_id = p_org_id AND om.user_id = auth.uid() AND om.role IN ('owner','admin'));
$function$
;

CREATE OR REPLACE FUNCTION public.is_org_member(p_org_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = p_org_id AND o.owner_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.organization_memberships om WHERE om.organization_id = p_org_id AND om.user_id = auth.uid());
$function$
;

CREATE OR REPLACE FUNCTION public.is_tenant_admin(p_tenant_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.tenants t WHERE t.id = p_tenant_id AND t.owner_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.tenant_profiles tp WHERE tp.tenant_id = p_tenant_id AND tp.user_id = auth.uid() AND tp.role IN ('owner','admin'))
      OR public.is_org_admin((SELECT organization_id FROM public.tenants WHERE id = p_tenant_id));
$function$
;

CREATE OR REPLACE FUNCTION public.is_tenant_staff(p_tenant_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.tenants t WHERE t.id = p_tenant_id AND t.owner_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.tenant_profiles tp WHERE tp.tenant_id = p_tenant_id AND tp.user_id = auth.uid() AND tp.role IN ('owner','admin','instructor'))
      OR public.is_org_admin((SELECT organization_id FROM public.tenants WHERE id = p_tenant_id));
$function$
;

CREATE OR REPLACE FUNCTION public.organizations_adjust_tenants_count_on_update()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  -- If organization changed, decrement old and increment new
  IF OLD.organization_id IS NOT NULL AND OLD.organization_id <> NEW.organization_id THEN
    UPDATE organizations
    SET tenants_count = GREATEST(tenants_count - 1, 0)
    WHERE id = OLD.organization_id;
  END IF;

  IF NEW.organization_id IS NOT NULL AND OLD.organization_id <> NEW.organization_id THEN
    UPDATE organizations
    SET tenants_count = tenants_count + 1
    WHERE id = NEW.organization_id;
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.organizations_decrement_tenants_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  IF OLD.organization_id IS NOT NULL THEN
    UPDATE organizations
    SET tenants_count = GREATEST(tenants_count - 1, 0)
    WHERE id = OLD.organization_id;
  END IF;
  RETURN OLD;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.organizations_increment_tenants_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.organization_id IS NOT NULL THEN
    UPDATE organizations
    SET tenants_count = tenants_count + 1
    WHERE id = NEW.organization_id;
  END IF;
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

grant delete on table "public"."course_faqs" to "anon";

grant insert on table "public"."course_faqs" to "anon";

grant references on table "public"."course_faqs" to "anon";

grant select on table "public"."course_faqs" to "anon";

grant trigger on table "public"."course_faqs" to "anon";

grant truncate on table "public"."course_faqs" to "anon";

grant update on table "public"."course_faqs" to "anon";

grant delete on table "public"."course_faqs" to "authenticated";

grant insert on table "public"."course_faqs" to "authenticated";

grant references on table "public"."course_faqs" to "authenticated";

grant select on table "public"."course_faqs" to "authenticated";

grant trigger on table "public"."course_faqs" to "authenticated";

grant truncate on table "public"."course_faqs" to "authenticated";

grant update on table "public"."course_faqs" to "authenticated";

grant delete on table "public"."course_faqs" to "service_role";

grant insert on table "public"."course_faqs" to "service_role";

grant references on table "public"."course_faqs" to "service_role";

grant select on table "public"."course_faqs" to "service_role";

grant trigger on table "public"."course_faqs" to "service_role";

grant truncate on table "public"."course_faqs" to "service_role";

grant update on table "public"."course_faqs" to "service_role";

grant delete on table "public"."course_files" to "anon";

grant insert on table "public"."course_files" to "anon";

grant references on table "public"."course_files" to "anon";

grant select on table "public"."course_files" to "anon";

grant trigger on table "public"."course_files" to "anon";

grant truncate on table "public"."course_files" to "anon";

grant update on table "public"."course_files" to "anon";

grant delete on table "public"."course_files" to "authenticated";

grant insert on table "public"."course_files" to "authenticated";

grant references on table "public"."course_files" to "authenticated";

grant select on table "public"."course_files" to "authenticated";

grant trigger on table "public"."course_files" to "authenticated";

grant truncate on table "public"."course_files" to "authenticated";

grant update on table "public"."course_files" to "authenticated";

grant delete on table "public"."course_files" to "service_role";

grant insert on table "public"."course_files" to "service_role";

grant references on table "public"."course_files" to "service_role";

grant select on table "public"."course_files" to "service_role";

grant trigger on table "public"."course_files" to "service_role";

grant truncate on table "public"."course_files" to "service_role";

grant update on table "public"."course_files" to "service_role";

grant delete on table "public"."course_instructors" to "anon";

grant insert on table "public"."course_instructors" to "anon";

grant references on table "public"."course_instructors" to "anon";

grant select on table "public"."course_instructors" to "anon";

grant trigger on table "public"."course_instructors" to "anon";

grant truncate on table "public"."course_instructors" to "anon";

grant update on table "public"."course_instructors" to "anon";

grant delete on table "public"."course_instructors" to "authenticated";

grant insert on table "public"."course_instructors" to "authenticated";

grant references on table "public"."course_instructors" to "authenticated";

grant select on table "public"."course_instructors" to "authenticated";

grant trigger on table "public"."course_instructors" to "authenticated";

grant truncate on table "public"."course_instructors" to "authenticated";

grant update on table "public"."course_instructors" to "authenticated";

grant delete on table "public"."course_instructors" to "service_role";

grant insert on table "public"."course_instructors" to "service_role";

grant references on table "public"."course_instructors" to "service_role";

grant select on table "public"."course_instructors" to "service_role";

grant trigger on table "public"."course_instructors" to "service_role";

grant truncate on table "public"."course_instructors" to "service_role";

grant update on table "public"."course_instructors" to "service_role";

grant delete on table "public"."course_modules" to "anon";

grant insert on table "public"."course_modules" to "anon";

grant references on table "public"."course_modules" to "anon";

grant select on table "public"."course_modules" to "anon";

grant trigger on table "public"."course_modules" to "anon";

grant truncate on table "public"."course_modules" to "anon";

grant update on table "public"."course_modules" to "anon";

grant delete on table "public"."course_modules" to "authenticated";

grant insert on table "public"."course_modules" to "authenticated";

grant references on table "public"."course_modules" to "authenticated";

grant select on table "public"."course_modules" to "authenticated";

grant trigger on table "public"."course_modules" to "authenticated";

grant truncate on table "public"."course_modules" to "authenticated";

grant update on table "public"."course_modules" to "authenticated";

grant delete on table "public"."course_modules" to "service_role";

grant insert on table "public"."course_modules" to "service_role";

grant references on table "public"."course_modules" to "service_role";

grant select on table "public"."course_modules" to "service_role";

grant trigger on table "public"."course_modules" to "service_role";

grant truncate on table "public"."course_modules" to "service_role";

grant update on table "public"."course_modules" to "service_role";

grant delete on table "public"."course_reviews" to "anon";

grant insert on table "public"."course_reviews" to "anon";

grant references on table "public"."course_reviews" to "anon";

grant select on table "public"."course_reviews" to "anon";

grant trigger on table "public"."course_reviews" to "anon";

grant truncate on table "public"."course_reviews" to "anon";

grant update on table "public"."course_reviews" to "anon";

grant delete on table "public"."course_reviews" to "authenticated";

grant insert on table "public"."course_reviews" to "authenticated";

grant references on table "public"."course_reviews" to "authenticated";

grant select on table "public"."course_reviews" to "authenticated";

grant trigger on table "public"."course_reviews" to "authenticated";

grant truncate on table "public"."course_reviews" to "authenticated";

grant update on table "public"."course_reviews" to "authenticated";

grant delete on table "public"."course_reviews" to "service_role";

grant insert on table "public"."course_reviews" to "service_role";

grant references on table "public"."course_reviews" to "service_role";

grant select on table "public"."course_reviews" to "service_role";

grant trigger on table "public"."course_reviews" to "service_role";

grant truncate on table "public"."course_reviews" to "service_role";

grant update on table "public"."course_reviews" to "service_role";

grant delete on table "public"."courses" to "anon";

grant insert on table "public"."courses" to "anon";

grant references on table "public"."courses" to "anon";

grant select on table "public"."courses" to "anon";

grant trigger on table "public"."courses" to "anon";

grant truncate on table "public"."courses" to "anon";

grant update on table "public"."courses" to "anon";

grant delete on table "public"."courses" to "authenticated";

grant insert on table "public"."courses" to "authenticated";

grant references on table "public"."courses" to "authenticated";

grant select on table "public"."courses" to "authenticated";

grant trigger on table "public"."courses" to "authenticated";

grant truncate on table "public"."courses" to "authenticated";

grant update on table "public"."courses" to "authenticated";

grant delete on table "public"."courses" to "service_role";

grant insert on table "public"."courses" to "service_role";

grant references on table "public"."courses" to "service_role";

grant select on table "public"."courses" to "service_role";

grant trigger on table "public"."courses" to "service_role";

grant truncate on table "public"."courses" to "service_role";

grant update on table "public"."courses" to "service_role";

grant delete on table "public"."enrollments" to "anon";

grant insert on table "public"."enrollments" to "anon";

grant references on table "public"."enrollments" to "anon";

grant select on table "public"."enrollments" to "anon";

grant trigger on table "public"."enrollments" to "anon";

grant truncate on table "public"."enrollments" to "anon";

grant update on table "public"."enrollments" to "anon";

grant delete on table "public"."enrollments" to "authenticated";

grant insert on table "public"."enrollments" to "authenticated";

grant references on table "public"."enrollments" to "authenticated";

grant select on table "public"."enrollments" to "authenticated";

grant trigger on table "public"."enrollments" to "authenticated";

grant truncate on table "public"."enrollments" to "authenticated";

grant update on table "public"."enrollments" to "authenticated";

grant delete on table "public"."enrollments" to "service_role";

grant insert on table "public"."enrollments" to "service_role";

grant references on table "public"."enrollments" to "service_role";

grant select on table "public"."enrollments" to "service_role";

grant trigger on table "public"."enrollments" to "service_role";

grant truncate on table "public"."enrollments" to "service_role";

grant update on table "public"."enrollments" to "service_role";

grant delete on table "public"."lesson_progress" to "anon";

grant insert on table "public"."lesson_progress" to "anon";

grant references on table "public"."lesson_progress" to "anon";

grant select on table "public"."lesson_progress" to "anon";

grant trigger on table "public"."lesson_progress" to "anon";

grant truncate on table "public"."lesson_progress" to "anon";

grant update on table "public"."lesson_progress" to "anon";

grant delete on table "public"."lesson_progress" to "authenticated";

grant insert on table "public"."lesson_progress" to "authenticated";

grant references on table "public"."lesson_progress" to "authenticated";

grant select on table "public"."lesson_progress" to "authenticated";

grant trigger on table "public"."lesson_progress" to "authenticated";

grant truncate on table "public"."lesson_progress" to "authenticated";

grant update on table "public"."lesson_progress" to "authenticated";

grant delete on table "public"."lesson_progress" to "service_role";

grant insert on table "public"."lesson_progress" to "service_role";

grant references on table "public"."lesson_progress" to "service_role";

grant select on table "public"."lesson_progress" to "service_role";

grant trigger on table "public"."lesson_progress" to "service_role";

grant truncate on table "public"."lesson_progress" to "service_role";

grant update on table "public"."lesson_progress" to "service_role";

grant delete on table "public"."lessons" to "anon";

grant insert on table "public"."lessons" to "anon";

grant references on table "public"."lessons" to "anon";

grant select on table "public"."lessons" to "anon";

grant trigger on table "public"."lessons" to "anon";

grant truncate on table "public"."lessons" to "anon";

grant update on table "public"."lessons" to "anon";

grant delete on table "public"."lessons" to "authenticated";

grant insert on table "public"."lessons" to "authenticated";

grant references on table "public"."lessons" to "authenticated";

grant select on table "public"."lessons" to "authenticated";

grant trigger on table "public"."lessons" to "authenticated";

grant truncate on table "public"."lessons" to "authenticated";

grant update on table "public"."lessons" to "authenticated";

grant delete on table "public"."lessons" to "service_role";

grant insert on table "public"."lessons" to "service_role";

grant references on table "public"."lessons" to "service_role";

grant select on table "public"."lessons" to "service_role";

grant trigger on table "public"."lessons" to "service_role";

grant truncate on table "public"."lessons" to "service_role";

grant update on table "public"."lessons" to "service_role";

grant delete on table "public"."organization_memberships" to "anon";

grant insert on table "public"."organization_memberships" to "anon";

grant references on table "public"."organization_memberships" to "anon";

grant select on table "public"."organization_memberships" to "anon";

grant trigger on table "public"."organization_memberships" to "anon";

grant truncate on table "public"."organization_memberships" to "anon";

grant update on table "public"."organization_memberships" to "anon";

grant delete on table "public"."organization_memberships" to "authenticated";

grant insert on table "public"."organization_memberships" to "authenticated";

grant references on table "public"."organization_memberships" to "authenticated";

grant select on table "public"."organization_memberships" to "authenticated";

grant trigger on table "public"."organization_memberships" to "authenticated";

grant truncate on table "public"."organization_memberships" to "authenticated";

grant update on table "public"."organization_memberships" to "authenticated";

grant delete on table "public"."organization_memberships" to "service_role";

grant insert on table "public"."organization_memberships" to "service_role";

grant references on table "public"."organization_memberships" to "service_role";

grant select on table "public"."organization_memberships" to "service_role";

grant trigger on table "public"."organization_memberships" to "service_role";

grant truncate on table "public"."organization_memberships" to "service_role";

grant update on table "public"."organization_memberships" to "service_role";

grant delete on table "public"."organizations" to "anon";

grant insert on table "public"."organizations" to "anon";

grant references on table "public"."organizations" to "anon";

grant select on table "public"."organizations" to "anon";

grant trigger on table "public"."organizations" to "anon";

grant truncate on table "public"."organizations" to "anon";

grant update on table "public"."organizations" to "anon";

grant delete on table "public"."organizations" to "authenticated";

grant insert on table "public"."organizations" to "authenticated";

grant references on table "public"."organizations" to "authenticated";

grant select on table "public"."organizations" to "authenticated";

grant trigger on table "public"."organizations" to "authenticated";

grant truncate on table "public"."organizations" to "authenticated";

grant update on table "public"."organizations" to "authenticated";

grant delete on table "public"."organizations" to "service_role";

grant insert on table "public"."organizations" to "service_role";

grant references on table "public"."organizations" to "service_role";

grant select on table "public"."organizations" to "service_role";

grant trigger on table "public"."organizations" to "service_role";

grant truncate on table "public"."organizations" to "service_role";

grant update on table "public"."organizations" to "service_role";

grant delete on table "public"."saas_profiles" to "anon";

grant insert on table "public"."saas_profiles" to "anon";

grant references on table "public"."saas_profiles" to "anon";

grant select on table "public"."saas_profiles" to "anon";

grant trigger on table "public"."saas_profiles" to "anon";

grant truncate on table "public"."saas_profiles" to "anon";

grant update on table "public"."saas_profiles" to "anon";

grant delete on table "public"."saas_profiles" to "authenticated";

grant insert on table "public"."saas_profiles" to "authenticated";

grant references on table "public"."saas_profiles" to "authenticated";

grant select on table "public"."saas_profiles" to "authenticated";

grant trigger on table "public"."saas_profiles" to "authenticated";

grant truncate on table "public"."saas_profiles" to "authenticated";

grant update on table "public"."saas_profiles" to "authenticated";

grant delete on table "public"."saas_profiles" to "service_role";

grant insert on table "public"."saas_profiles" to "service_role";

grant references on table "public"."saas_profiles" to "service_role";

grant select on table "public"."saas_profiles" to "service_role";

grant trigger on table "public"."saas_profiles" to "service_role";

grant truncate on table "public"."saas_profiles" to "service_role";

grant update on table "public"."saas_profiles" to "service_role";

grant delete on table "public"."tenant_profiles" to "anon";

grant insert on table "public"."tenant_profiles" to "anon";

grant references on table "public"."tenant_profiles" to "anon";

grant select on table "public"."tenant_profiles" to "anon";

grant trigger on table "public"."tenant_profiles" to "anon";

grant truncate on table "public"."tenant_profiles" to "anon";

grant update on table "public"."tenant_profiles" to "anon";

grant delete on table "public"."tenant_profiles" to "authenticated";

grant insert on table "public"."tenant_profiles" to "authenticated";

grant references on table "public"."tenant_profiles" to "authenticated";

grant select on table "public"."tenant_profiles" to "authenticated";

grant trigger on table "public"."tenant_profiles" to "authenticated";

grant truncate on table "public"."tenant_profiles" to "authenticated";

grant update on table "public"."tenant_profiles" to "authenticated";

grant delete on table "public"."tenant_profiles" to "service_role";

grant insert on table "public"."tenant_profiles" to "service_role";

grant references on table "public"."tenant_profiles" to "service_role";

grant select on table "public"."tenant_profiles" to "service_role";

grant trigger on table "public"."tenant_profiles" to "service_role";

grant truncate on table "public"."tenant_profiles" to "service_role";

grant update on table "public"."tenant_profiles" to "service_role";

grant delete on table "public"."tenants" to "anon";

grant insert on table "public"."tenants" to "anon";

grant references on table "public"."tenants" to "anon";

grant select on table "public"."tenants" to "anon";

grant trigger on table "public"."tenants" to "anon";

grant truncate on table "public"."tenants" to "anon";

grant update on table "public"."tenants" to "anon";

grant delete on table "public"."tenants" to "authenticated";

grant insert on table "public"."tenants" to "authenticated";

grant references on table "public"."tenants" to "authenticated";

grant select on table "public"."tenants" to "authenticated";

grant trigger on table "public"."tenants" to "authenticated";

grant truncate on table "public"."tenants" to "authenticated";

grant update on table "public"."tenants" to "authenticated";

grant delete on table "public"."tenants" to "service_role";

grant insert on table "public"."tenants" to "service_role";

grant references on table "public"."tenants" to "service_role";

grant select on table "public"."tenants" to "service_role";

grant trigger on table "public"."tenants" to "service_role";

grant truncate on table "public"."tenants" to "service_role";

grant update on table "public"."tenants" to "service_role";

grant delete on table "public"."video_access_logs" to "anon";

grant insert on table "public"."video_access_logs" to "anon";

grant references on table "public"."video_access_logs" to "anon";

grant select on table "public"."video_access_logs" to "anon";

grant trigger on table "public"."video_access_logs" to "anon";

grant truncate on table "public"."video_access_logs" to "anon";

grant update on table "public"."video_access_logs" to "anon";

grant delete on table "public"."video_access_logs" to "authenticated";

grant insert on table "public"."video_access_logs" to "authenticated";

grant references on table "public"."video_access_logs" to "authenticated";

grant select on table "public"."video_access_logs" to "authenticated";

grant trigger on table "public"."video_access_logs" to "authenticated";

grant truncate on table "public"."video_access_logs" to "authenticated";

grant update on table "public"."video_access_logs" to "authenticated";

grant delete on table "public"."video_access_logs" to "service_role";

grant insert on table "public"."video_access_logs" to "service_role";

grant references on table "public"."video_access_logs" to "service_role";

grant select on table "public"."video_access_logs" to "service_role";

grant trigger on table "public"."video_access_logs" to "service_role";

grant truncate on table "public"."video_access_logs" to "service_role";

grant update on table "public"."video_access_logs" to "service_role";

grant delete on table "public"."video_tamper_events" to "anon";

grant insert on table "public"."video_tamper_events" to "anon";

grant references on table "public"."video_tamper_events" to "anon";

grant select on table "public"."video_tamper_events" to "anon";

grant trigger on table "public"."video_tamper_events" to "anon";

grant truncate on table "public"."video_tamper_events" to "anon";

grant update on table "public"."video_tamper_events" to "anon";

grant delete on table "public"."video_tamper_events" to "authenticated";

grant insert on table "public"."video_tamper_events" to "authenticated";

grant references on table "public"."video_tamper_events" to "authenticated";

grant select on table "public"."video_tamper_events" to "authenticated";

grant trigger on table "public"."video_tamper_events" to "authenticated";

grant truncate on table "public"."video_tamper_events" to "authenticated";

grant update on table "public"."video_tamper_events" to "authenticated";

grant delete on table "public"."video_tamper_events" to "service_role";

grant insert on table "public"."video_tamper_events" to "service_role";

grant references on table "public"."video_tamper_events" to "service_role";

grant select on table "public"."video_tamper_events" to "service_role";

grant trigger on table "public"."video_tamper_events" to "service_role";

grant truncate on table "public"."video_tamper_events" to "service_role";

grant update on table "public"."video_tamper_events" to "service_role";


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



  create policy "course_reviews_update"
  on "public"."course_reviews"
  as permissive
  for update
  to public
using ((user_id = auth.uid()))
with check ((user_id = auth.uid()));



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



  create policy "Users can insert their own progress"
  on "public"."lesson_progress"
  as permissive
  for insert
  to public
with check ((auth.uid() = user_id));



  create policy "Users can read their own progress"
  on "public"."lesson_progress"
  as permissive
  for select
  to public
using ((auth.uid() = user_id));



  create policy "Users can update their own progress"
  on "public"."lesson_progress"
  as permissive
  for update
  to public
using ((auth.uid() = user_id));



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
using ((public.is_course_staff(course_id) OR (public.is_enrolled(course_id) AND (is_published = true))));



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



  create policy "organizations_delete"
  on "public"."organizations"
  as permissive
  for delete
  to public
using ((owner_id = auth.uid()));



  create policy "organizations_insert"
  on "public"."organizations"
  as permissive
  for insert
  to public
with check ((owner_id = auth.uid()));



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



  create policy "saas_profiles_own"
  on "public"."saas_profiles"
  as permissive
  for all
  to authenticated
using ((id = auth.uid()))
with check ((id = auth.uid()));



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
  WHERE ((t.id = tenant_profiles.tenant_id) AND (t.owner_id = auth.uid()))))) OR public.is_tenant_admin(tenant_id)));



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



  create policy "tenants_select_public"
  on "public"."tenants"
  as permissive
  for select
  to anon, authenticated
using ((status = 'active'::text));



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

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


  create policy "Authenticated users can upload avatars"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check ((bucket_id = 'avatars'::text));



  create policy "Public read access for avatars"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'avatars'::text));



  create policy "Users can delete own avatars"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));



  create policy "Users can update own avatars"
  on "storage"."objects"
  as permissive
  for update
  to authenticated
using (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])))
with check (((bucket_id = 'avatars'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));



