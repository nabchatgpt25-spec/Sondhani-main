-- Migration 0004: Production Storage Buckets, Proof Uploads, Join Indexes & Constraint Alignment
-- Safe and idempotent on both fresh and existing deployments in Supabase SQL Editor.

alter table if exists public.donation_records add column if not exists proof_url text;
alter table if exists public.donation_records add column if not exists created_at timestamptz not null default now();
alter table if exists public.certificates add column if not exists created_at timestamptz not null default now();
alter table if exists public.community_posts add column if not exists image_url text;
alter table if exists public.community_posts add column if not exists created_at timestamptz not null default now();
alter table if exists public.donation_camps add column if not exists created_at timestamptz not null default now();
alter table if exists public.notifications add column if not exists created_at timestamptz not null default now();

do $$
begin
  alter table public.donors add constraint chk_donors_contact_pref
    check (contact_preference in ('allow_request','hide_contact')) not valid;
exception when duplicate_object or check_violation or undefined_table then null;
end $$;

do $$
begin
  alter table public.community_posts add constraint chk_posts_type
    check (post_type in ('story','achievement','certificate','general')) not valid;
exception when duplicate_object or check_violation or undefined_table then null;
end $$;

do $$
begin
  alter table public.donation_camps drop constraint if exists chk_camps_status;
  alter table public.donation_camps add constraint chk_camps_status
    check (status in ('upcoming','live','completed')) not valid;
exception when duplicate_object or check_violation or undefined_table then null;
end $$;

do $$
begin
  if to_regclass('public.camp_registrations') is not null then
    create index if not exists idx_camp_registrations_donor on public.camp_registrations (donor_id);
  end if;
  if to_regclass('public.post_likes') is not null then
    create index if not exists idx_post_likes_donor on public.post_likes (donor_id);
  end if;
  if to_regclass('public.request_pledges') is not null then
    create index if not exists idx_request_pledges_donor on public.request_pledges (donor_id);
  end if;
  if to_regclass('public.notification_reads') is not null then
    create index if not exists idx_notification_reads_donor on public.notification_reads (donor_id);
  end if;
  if to_regclass('public.donor_contact_requests') is not null then
    create index if not exists idx_donor_contact_requests_target on public.donor_contact_requests (target_donor_id, created_at desc);
  end if;
  if to_regclass('public.site_settings') is not null then
    insert into public.site_settings (id) values ('global') on conflict (id) do nothing;
  end if;
end $$;

-- Provision 4 Production Storage Buckets safely (handled automatically by backend API as well)
do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values
    ('donor-avatars', 'donor-avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
    ('donor-covers', 'donor-covers', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
    ('community-media', 'community-media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
    ('donation-proofs', 'donation-proofs', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
  on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
exception when insufficient_privilege or undefined_table then
  raise notice 'Skipping storage.buckets insert (managed by backend Storage API).';
end $$;

do $$
begin
  drop policy if exists public_read_sondhani_media on storage.objects;
  create policy public_read_sondhani_media on storage.objects
    for select to anon, authenticated
    using (bucket_id in ('donor-avatars', 'donor-covers', 'community-media'));

  drop policy if exists auth_upload_own_sondhani_media on storage.objects;
  create policy auth_upload_own_sondhani_media on storage.objects
    for insert to authenticated
    with check (
      bucket_id in ('donor-avatars', 'donor-covers', 'community-media', 'donation-proofs')
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists auth_update_own_sondhani_media on storage.objects;
  create policy auth_update_own_sondhani_media on storage.objects
    for update to authenticated
    using (
      bucket_id in ('donor-avatars', 'donor-covers', 'community-media', 'donation-proofs')
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists auth_delete_own_sondhani_media on storage.objects;
  create policy auth_delete_own_sondhani_media on storage.objects
    for delete to authenticated
    using (
      bucket_id in ('donor-avatars', 'donor-covers', 'community-media', 'donation-proofs')
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists service_role_all_storage_objects on storage.objects;
  create policy service_role_all_storage_objects on storage.objects
    for all to service_role
    using (true)
    with check (true);
exception when insufficient_privilege or undefined_table then
  raise notice 'Skipping storage.objects policies (server uses service_role Storage API).';
end $$;

notify pgrst, 'reload schema';
