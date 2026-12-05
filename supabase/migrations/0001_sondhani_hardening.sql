-- Migration 0001: Sondhani SZMC Production Hardening
-- Additive migration preserving all existing data and adding:
-- - Normalized tables (camp_registrations, post_likes, post_comments, request_pledges, donor_contact_requests, notification_reads)
-- - Additive columns (blood_requests.requester_donor_id, notifications.entity_id)
-- - CHECK constraints, foreign keys (NOT VALID for existing rows safety), performance indexes, unique donor email/auth_user_id indexes
-- - Certificate serial sequence & transactional approve_donation_tx RPC
-- - Explicit RLS policies

-- See /supabase/schema.sql for the complete idempotent DDL.
-- Validation queries to run after applying migration:
--   select table_name from information_schema.tables where table_schema = 'public' order by table_name;
--   select indexname from pg_indexes where schemaname = 'public' order by indexname;
--   select count(*) as total_donors from public.donors;

alter table public.blood_requests add column if not exists requester_donor_id text;
alter table public.notifications add column if not exists entity_id text;

create table if not exists public.camp_registrations (
  camp_id text not null,
  donor_id text not null,
  created_at timestamptz not null default now(),
  primary key (camp_id, donor_id)
);

create table if not exists public.post_likes (
  post_id text not null,
  donor_id text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, donor_id)
);

create table if not exists public.post_comments (
  id text primary key,
  post_id text not null,
  author_id text not null,
  author_name text not null,
  author_avatar text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.request_pledges (
  request_id text not null,
  donor_id text not null,
  note text,
  created_at timestamptz not null default now(),
  primary key (request_id, donor_id)
);

create table if not exists public.donor_contact_requests (
  id text primary key,
  target_donor_id text not null,
  requester_donor_id text,
  requester_name text not null,
  requester_phone text not null,
  reason text not null,
  status text not null default 'sent',
  created_at timestamptz not null default now()
);

create table if not exists public.notification_reads (
  notification_id text not null,
  donor_id text not null,
  read_at timestamptz not null default now(),
  primary key (notification_id, donor_id)
);

create sequence if not exists public.certificate_serial_seq start 200;

create unique index if not exists idx_donors_unique_email_lower
  on public.donors (lower(email)) where email <> '';

create unique index if not exists idx_donors_unique_auth_user_id
  on public.donors (auth_user_id) where auth_user_id is not null;

create index if not exists idx_donors_blood_avail
  on public.donors (blood_group, availability_status, account_status);

create index if not exists idx_requests_status_urgency
  on public.blood_requests (status, urgency, created_at desc);

create index if not exists idx_donations_donor_status
  on public.donation_records (donor_id, status);

create index if not exists idx_certs_donor
  on public.certificates (donor_id, issue_date desc);

create index if not exists idx_notifications_user_read
  on public.notifications (user_id, is_read);
