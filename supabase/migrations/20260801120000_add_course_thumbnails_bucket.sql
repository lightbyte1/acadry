insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-thumbnails', 'course-thumbnails', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "Course thumbnails upload"
on storage.objects
as permissive
for insert
to authenticated
with check (bucket_id = 'course-thumbnails');

create policy "Course thumbnails public read"
on storage.objects
as permissive
for select
to public
using (bucket_id = 'course-thumbnails');

create policy "Course thumbnails update"
on storage.objects
as permissive
for update
to authenticated
using (bucket_id = 'course-thumbnails')
with check (bucket_id = 'course-thumbnails');

create policy "Course thumbnails delete"
on storage.objects
as permissive
for delete
to authenticated
using (bucket_id = 'course-thumbnails');
