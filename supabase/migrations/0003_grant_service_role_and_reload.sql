-- Migration 0003: Grant service_role & public read privileges and reload PostgREST schema cache
-- Fixes PostgreSQL 42501 ("permission denied for table donors") when RLS policies exist without table-level GRANTs.

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all routines in schema public to service_role;

grant select on public.donors to authenticated;
grant select on public.notices to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant all on routines to service_role;

do $$
declare
  tbl text;
  all_tables text[] := array[
    'donors','blood_requests','donation_records','certificates','community_posts',
    'donation_camps','notifications','notices','site_settings',
    'user_activity_logs','admin_audit_logs','camp_registrations',
    'post_likes','post_comments','request_pledges','donor_contact_requests','notification_reads'
  ];
begin
  foreach tbl in array all_tables loop
    if to_regclass(format('public.%I', tbl)) is not null then
      execute format('drop policy if exists service_role_all_%I on public.%I', tbl, tbl);
      execute format(
        'create policy service_role_all_%I on public.%I for all to service_role using (true) with check (true)',
        tbl, tbl
      );
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
