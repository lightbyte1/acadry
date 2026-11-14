alter policy "tenant_profiles_insert"
on "public"."tenant_profiles"
with check (
  (
    user_id = auth.uid()
    and exists (
      select 1 from public.tenants t
      where t.id = tenant_profiles.tenant_id
      and t.owner_id = auth.uid()
    )
  )
  or public.is_tenant_admin(tenant_id)
  or (user_id = auth.uid() and role = 'member')
);