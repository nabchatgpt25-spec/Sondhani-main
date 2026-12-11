-- Migration 0003: Grant service_role & harden RLS/privileges safely on existing tables and reload PostgREST schema cache
-- Safe to run even when only a subset of tables exists yet (prevents 42P01 / 42501 errors in Supabase SQL Editor).

do $$
begin
  grant usage on schema public to anon, authenticated, service_role;
exception when insufficient_privilege then
  raise notice 'Skipping schema usage grant: %', sqlerrm;
end $$;

do $$
begin
  grant all privileges on all sequences in schema public to service_role;
  grant all privileges on all routines in schema public to service_role;
exception when insufficient_privilege then
  raise notice 'Skipping bulk schema grants: %', sqlerrm;
end $$;

do $$
begin
  alter default privileges in schema public grant all on tables to service_role;
  alter default privileges in schema public grant all on sequences to service_role;
  alter default privileges in schema public grant all on routines to service_role;
exception when insufficient_privilege then
  raise notice 'Skipping alter default privileges: %', sqlerrm;
end $$;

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
      begin
        execute format('alter table public.%I enable row level security', tbl);
        execute format('revoke all on table public.%I from public, anon, authenticated', tbl);
        execute format('grant all privileges on table public.%I to service_role', tbl);
        execute format('drop policy if exists service_role_all_%I on public.%I', tbl, tbl);
        execute format(
          'create policy service_role_all_%I on public.%I for all to service_role using (true) with check (true)',
          tbl, tbl
        );
      exception when insufficient_privilege then
        raise notice 'Skipping policy/grant on public.%: %', tbl, sqlerrm;
      end;
    end if;
  end loop;

  if to_regclass('public.donors') is not null then
    execute 'grant select on public.donors to authenticated';
    execute 'drop policy if exists auth_read_own_donor on public.donors';
    execute $pol$
      create policy auth_read_own_donor on public.donors
        for select to authenticated
        using (
          auth.uid()::text = auth_user_id::text
          or (
            coalesce((auth.jwt()->>'email_verified')::boolean, false) = true
            and lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
          )
        )
    $pol$;
  end if;
  if to_regclass('public.notices') is not null then
    execute 'grant select on public.notices to anon, authenticated';
    execute 'drop policy if exists auth_read_public_notices on public.notices';
    execute $pol$
      create policy auth_read_public_notices on public.notices
        for select to anon, authenticated
        using (is_active = true)
    $pol$;
  end if;
  if to_regclass('public.site_settings') is not null then
    execute 'grant select on public.site_settings to anon, authenticated';
    execute 'drop policy if exists auth_read_site_settings on public.site_settings';
    execute $pol$
      create policy auth_read_site_settings on public.site_settings
        for select to anon, authenticated
        using (true)
    $pol$;
  end if;

  if to_regprocedure('public.approve_donation_tx(text,text,text,text)') is not null then
    execute 'revoke all on function public.approve_donation_tx(text, text, text, text) from public, anon, authenticated';
    execute 'grant execute on function public.approve_donation_tx(text, text, text, text) to service_role';
  end if;
end $$;

notify pgrst, 'reload schema';
