create policy "video_access_logs_insert_own"
  on "public"."video_access_logs"
  as permissive
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "video_tamper_events_insert_own"
  on "public"."video_tamper_events"
  as permissive
  for insert
  to authenticated
  with check (user_id = auth.uid());