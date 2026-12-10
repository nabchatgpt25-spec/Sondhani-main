-- Migration 0004: Production Storage Buckets, Proof Uploads, Join Indexes & Constraint Alignment
-- Safe and idempotent on both fresh and existing deployments.

alter table public.donation_records add column if not exists proof_url text;
alter table public.donation_records add column if not exists created_at timestamptz not null default now();
alter table public.certificates add column if not exists created_at timestamptz not null default now();
alter table public.community_posts add column if not exists image_url text;
alter table public.community_posts add column if not exists created_at timestamptz not null default now();
alter table public.donation_camps add column if not exists created_at timestamptz not null default now();
alter table public.notifications add column if not exists created_at timestamptz not null default now();

do $$
begin
  alter table public.donors add constraint chk_donors_contact_pref
    check (contact_preference in ('allow_request','hide_contact'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.community_posts add constraint chk_posts_type
    check (post_type in ('story','achievement','certificate','general'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donation_camps drop constraint if exists chk_camps_status;
  alter table public.donation_camps add constraint chk_camps_status
    check (status in ('upcoming','live','completed'));
exception when duplicate_object then null;
end $$;

create index if not exists idx_camp_registrations_donor
  on public.camp_registrations (donor_id);

create index if not exists idx_post_likes_donor
  on public.post_likes (donor_id);

create index if not exists idx_request_pledges_donor
  on public.request_pledges (donor_id);

create index if not exists idx_notification_reads_donor
  on public.notification_reads (donor_id);

create index if not exists idx_donor_contact_requests_target
  on public.donor_contact_requests (target_donor_id, created_at desc);

insert into public.site_settings (id)
values ('global')
on conflict (id) do nothing;

-- Provision 4 Production Storage Buckets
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

drop policy if exists service_role_all_storage_buckets on storage.buckets;
create policy service_role_all_storage_buckets on storage.buckets
  for all to service_role
  using (true)
  with check (true);

notify pgrst, 'reload schema';
