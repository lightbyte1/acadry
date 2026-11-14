-- Add lesson_type column with a default of 'video' for existing rows
alter table "public"."lessons"
  add column "lesson_type" text not null default 'video';

-- Constrain to valid types
alter table "public"."lessons"
  add constraint "lessons_lesson_type_check"
  check (lesson_type in ('video', 'article', 'quiz', 'assignment'));
