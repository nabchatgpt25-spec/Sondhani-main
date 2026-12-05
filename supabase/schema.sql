-- Sondhani SZMC Blood Donor Platform - Hardened Supabase PostgreSQL Schema
-- Idempotent: Safe to run in Supabase Dashboard -> SQL Editor on fresh or existing databases.

create extension if not exists pgcrypto;

-- =========================================================
-- 1. CORE TABLES
-- =========================================================

create table if not exists public.donors (
  id text primary key,
  user_id text not null,
  auth_user_id text,
  role text not null default 'donor',
  account_status text not null default 'active',
  last_seen_at text,
  full_name text not null,
  blood_group text not null,
  batch text not null,
  district_area text not null,
  avatar_url text not null,
  cover_url text,
  availability_status text not null default 'available',
  last_donation_date text,
  estimated_next_eligibility text not null,
  donation_count integer not null default 0,
  certificates_count integer not null default 0,
  privacy_level text not null default 'public',
  contact_preference text not null default 'allow_request',
  phone_number text not null default '',
  email text not null default '',
  bio text,
  achievements jsonb not null default '[]'::jsonb,
  is_verified_donor boolean not null default false,
  joined_date text not null,
  created_at timestamptz not null default now()
);

-- Safe additive columns for existing deployments
alter table public.donors add column if not exists auth_user_id text;
alter table public.donors add column if not exists role text not null default 'donor';
alter table public.donors add column if not exists account_status text not null default 'active';
alter table public.donors add column if not exists last_seen_at text;

create table if not exists public.blood_requests (
  id text primary key,
  requester_name text not null,
  requester_donor_id text,
  contact_phone text not null,
  blood_group text not null,
  units_required integer not null default 1,
  hospital_location text not null,
  required_date text not null,
  required_time text not null,
  urgency text not null default 'normal',
  additional_info text,
  status text not null default 'pending',
  verified_by text,
  created_at text not null,
  responses_count integer not null default 0
);

alter table public.blood_requests add column if not exists requester_donor_id text;

create table if not exists public.donation_records (
  id text primary key,
  donor_id text not null,
  donation_number integer not null,
  date text not null,
  location text not null,
  blood_group text not null,
  status text not null default 'pending',
  verified_by text,
  verified_date text,
  verification_notes text
);

create table if not exists public.certificates (
  id text primary key,
  donor_id text not null,
  donor_name text not null,
  achievement_name text not null,
  verified_donation_count integer not null,
  issue_date text not null,
  authorized_signer text not null,
  qr_code_url text not null
);

create table if not exists public.community_posts (
  id text primary key,
  author_id text not null,
  author_name text not null,
  author_batch text not null,
  author_blood_group text not null,
  author_avatar text not null,
  post_type text not null default 'general',
  content text not null,
  image_url text,
  donation_number integer,
  achievement_title text,
  likes_count integer not null default 0,
  has_liked boolean not null default false,
  comments jsonb not null default '[]'::jsonb,
  timestamp text not null
);

create table if not exists public.donation_camps (
  id text primary key,
  name text not null,
  date text not null,
  time text not null,
  location text not null,
  organizer text not null,
  status text not null default 'upcoming',
  description text not null,
  registered_donors_count integer not null default 0,
  is_registered boolean not null default false
);

create table if not exists public.notifications (
  id text primary key,
  user_id text not null,
  type text not null,
  title text not null,
  message text not null,
  timestamp text not null,
  is_read boolean not null default false,
  action_url text,
  entity_id text
);

alter table public.notifications add column if not exists entity_id text;

create table if not exists public.notices (
  id text primary key,
  title text not null,
  message text not null,
  severity text not null default 'info',
  show_banner boolean not null default true,
  push_notification boolean not null default true,
  is_active boolean not null default true,
  expires_at text,
  created_by text not null,
  created_by_role text not null default 'admin',
  created_at text not null
);

create table if not exists public.site_settings (
  id text primary key,
  theme_mode text not null default 'dark',
  bg_canvas text not null default '#07090E',
  bg_surface text not null default '#0E121B',
  text_primary text not null default '#F8FAFC',
  text_muted text not null default '#94A3B8',
  accent_primary text not null default '#DC2626',
  accent_secondary text not null default '#E11D48',
  border_subtle text not null default '#1E293B',
  display_font text not null default 'Plus Jakarta Sans',
  body_font text not null default 'DM Sans',
  mono_font text not null default 'JetBrains Mono',
  font_scale numeric not null default 1,
  border_radius integer not null default 16,
  brand_name text not null default 'SONDHANI',
  brand_subtext text not null default 'SZMC Unit, Bogura',
  hero_headline text not null default 'ONE DONATION.',
  hero_highlight text not null default 'A POSSIBILITY OF LIFE.',
  hero_subheadline text not null default 'Connect with verified SZMC medical blood donors, respond to critical hospital emergency requests, track your verified donation journey, and inspire our medical campus community.',
  helpline_phone text not null default '01712-345678 (24/7 Desk)',
  helpline_email text not null default 'sondhani@szmc.edu.bd',
  helpline_address text not null default 'Sondhani Room, 1st Floor, SZMC Hospital, Silimpur, Bogura-5800',
  footer_tagline text not null default 'EVERY DROP CREATES A STORY',
  show_emergency_banner boolean not null default true,
  show_live_stats boolean not null default true,
  show_journey_section boolean not null default true,
  updated_by text,
  updated_at text
);

create table if not exists public.user_activity_logs (
  id text primary key,
  user_id text not null,
  user_email text not null,
  user_role text not null,
  event_type text not null,
  summary text not null,
  device_summary text not null default '',
  created_at text not null
);

create table if not exists public.admin_audit_logs (
  id text primary key,
  actor_id text not null,
  actor_email text not null,
  actor_role text not null,
  action text not null,
  target_table text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at text not null
);

-- =========================================================
-- 2. NORMALIZED INTERACTION TABLES (1,500+ USER SCALABILITY)
-- =========================================================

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

-- =========================================================
-- 3. CONSTRAINTS, SEQUENCES & PERFORMANCE INDEXES
-- =========================================================

create sequence if not exists public.certificate_serial_seq start 200;

do $$
begin
  alter table public.donors add constraint chk_donors_blood_group
    check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_role
    check (role in ('donor','admin','super_admin'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_account_status
    check (account_status in ('active','suspended'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_availability
    check (availability_status in ('available','ineligible','inactive'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_privacy
    check (privacy_level in ('public','limited','private'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.blood_requests add constraint chk_requests_urgency
    check (urgency in ('normal','urgent','critical'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.blood_requests add constraint chk_requests_status
    check (status in ('pending','verified','active','partially_fulfilled','fulfilled','rejected','expired'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.donation_records add constraint chk_donations_status
    check (status in ('pending','verified','rejected'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.notices add constraint chk_notices_severity
    check (severity in ('info','urgent','critical'));
exception when duplicate_object then null;
end $$;

-- Foreign key integrity added safely
do $$
begin
  alter table public.donation_records
    add constraint fk_donation_records_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.certificates
    add constraint fk_certificates_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.camp_registrations
    add constraint fk_camp_reg_camp
    foreign key (camp_id) references public.donation_camps(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.post_likes
    add constraint fk_post_likes_post
    foreign key (post_id) references public.community_posts(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.post_comments
    add constraint fk_post_comments_post
    foreign key (post_id) references public.community_posts(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.request_pledges
    add constraint fk_request_pledges_request
    foreign key (request_id) references public.blood_requests(id) on delete cascade not valid;
exception when duplicate_object then null;
end $$;

-- Unique & Secondary Indexes
create unique index if not exists idx_donors_unique_email_lower
  on public.donors (lower(email)) where email <> '';

create unique index if not exists idx_donors_unique_auth_user_id
  on public.donors (auth_user_id) where auth_user_id is not null;

create index if not exists idx_donors_blood_avail
  on public.donors (blood_group, availability_status, account_status);

create index if not exists idx_donors_role
  on public.donors (role);

create index if not exists idx_donors_donation_count
  on public.donors (donation_count desc);

create index if not exists idx_requests_status_urgency
  on public.blood_requests (status, urgency, created_at desc);

create index if not exists idx_requests_blood_group
  on public.blood_requests (blood_group);

create index if not exists idx_donations_donor_status
  on public.donation_records (donor_id, status);

create index if not exists idx_donations_status
  on public.donation_records (status, donation_number desc);

create index if not exists idx_certs_donor
  on public.certificates (donor_id, issue_date desc);

create index if not exists idx_posts_author
  on public.community_posts (author_id, post_type);

create index if not exists idx_post_comments_post
  on public.post_comments (post_id, created_at asc);

create index if not exists idx_notifications_user_read
  on public.notifications (user_id, is_read);

create index if not exists idx_notices_active
  on public.notices (is_active, show_banner, created_at desc);

create index if not exists idx_activity_created
  on public.user_activity_logs (created_at desc, event_type);

create index if not exists idx_audit_created
  on public.admin_audit_logs (created_at desc, target_table);

-- =========================================================
-- 4. ROW LEVEL SECURITY POLICIES
-- =========================================================

alter table public.donors enable row level security;
alter table public.blood_requests enable row level security;
alter table public.donation_records enable row level security;
alter table public.certificates enable row level security;
alter table public.community_posts enable row level security;
alter table public.donation_camps enable row level security;
alter table public.notifications enable row level security;
alter table public.notices enable row level security;
alter table public.site_settings enable row level security;
alter table public.user_activity_logs enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.camp_registrations enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.request_pledges enable row level security;
alter table public.donor_contact_requests enable row level security;
alter table public.notification_reads enable row level security;

-- Grant full controlled backend access to service_role and block anonymous direct client access to sensitive tables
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
    execute format('drop policy if exists service_role_all_%I on public.%I', tbl, tbl);
    execute format(
      'create policy service_role_all_%I on public.%I for all to service_role using (true) with check (true)',
      tbl, tbl
    );
  end loop;
end $$;

-- Authenticated users can read their own donor profile / notifications directly if needed
drop policy if exists auth_read_own_donor on public.donors;
create policy auth_read_own_donor on public.donors
  for select to authenticated
  using (auth.uid()::text = auth_user_id or lower(email) = lower(coalesce(auth.jwt()->>'email', '')));

drop policy if exists auth_read_public_notices on public.notices;
create policy auth_read_public_notices on public.notices
  for select to anon, authenticated
  using (is_active = true);

drop policy if exists auth_read_site_settings on public.site_settings;
create policy auth_read_site_settings on public.site_settings
  for select to anon, authenticated
  using (true);

-- =========================================================
-- 5. TRANSACTIONAL DONATION VERIFICATION RPC
-- =========================================================

create or replace function public.approve_donation_tx(
  p_donation_id text,
  p_actor_name text,
  p_actor_role text,
  p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_don public.donation_records%rowtype;
  v_donor public.donors%rowtype;
  v_verified_date text;
  v_today text;
  v_next_elig text;
  v_new_count integer;
  v_cert_seq bigint;
  v_cert_id text;
  v_achievement_name text := 'VOLUNTARY BLOOD DONATION';
  v_notif_id text;
  v_verifier_label text;
begin
  select * into v_don from public.donation_records where id = p_donation_id for update;
  if not found then
    return jsonb_build_object('error', 'Donation record not found', 'status', 404);
  end if;

  if v_don.status = 'verified' then
    return jsonb_build_object('error', 'Donation is already verified', 'status', 409);
  end if;

  select * into v_donor from public.donors where id = v_don.donor_id for update;
  if not found then
    return jsonb_build_object('error', 'Target donor not found', 'status', 404);
  end if;

  v_today := to_char(current_date, 'YYYY-MM-DD');
  v_next_elig := to_char((current_date + interval '90 days')::date, 'YYYY-MM-DD');
  v_verified_date := to_char(current_date, 'DD Mon YYYY');
  v_new_count := greatest(0, coalesce(v_donor.donation_count, 0)) + 1;
  v_verifier_label := p_actor_name || ' (' || case when p_actor_role = 'super_admin' then 'Super Admin' else 'Admin' end || ')';

  update public.donation_records
  set status = 'verified',
      verified_by = v_verifier_label,
      verified_date = v_verified_date,
      verification_notes = coalesce(nullif(trim(p_notes), ''), 'Verified by Sondhani Admin Desk')
  where id = p_donation_id;

  if v_new_count >= 25 then v_achievement_name := 'SONDHANI LEGEND';
  elsif v_new_count >= 15 then v_achievement_name := 'SONDHANI HERO';
  elsif v_new_count >= 10 then v_achievement_name := 'PLATINUM DONOR';
  elsif v_new_count >= 7 then v_achievement_name := 'GOLD DONOR';
  elsif v_new_count >= 5 then v_achievement_name := 'SILVER DONOR';
  elsif v_new_count >= 3 then v_achievement_name := 'BRONZE DONOR';
  elsif v_new_count >= 1 then v_achievement_name := 'FIRST DROP';
  end if;

  v_cert_seq := nextval('public.certificate_serial_seq');
  v_cert_id := 'SDN-CERT-' || to_char(current_date, 'YYYY') || '-' || lpad(v_cert_seq::text, 6, '0');
  v_notif_id := 'notif-' || extract(epoch from clock_timestamp())::bigint::text || '-' || floor(random() * 1000)::int::text;

  update public.donors
  set donation_count = v_new_count,
      certificates_count = greatest(0, coalesce(v_donor.certificates_count, 0)) + 1,
      last_donation_date = v_today,
      estimated_next_eligibility = v_next_elig,
      availability_status = 'ineligible'
  where id = v_donor.id;

  insert into public.certificates (
    id, donor_id, donor_name, achievement_name, verified_donation_count,
    issue_date, authorized_signer, qr_code_url
  ) values (
    v_cert_id,
    v_donor.id,
    v_donor.full_name,
    v_achievement_name,
    v_new_count,
    v_today,
    'President & GS, Sondhani SZMC',
    '/?cert=' || v_cert_id
  );

  insert into public.notifications (
    id, user_id, type, title, message, timestamp, is_read, entity_id
  ) values (
    v_notif_id,
    v_donor.id,
    'donation_verified',
    'Donation #' || v_don.donation_number || ' Verified',
    'Verified by ' || p_actor_name || '. Certificate ' || v_cert_id || ' issued.',
    'Just now',
    false,
    v_cert_id
  );

  return jsonb_build_object(
    'ok', true,
    'certId', v_cert_id,
    'notifId', v_notif_id,
    'newCount', v_new_count,
    'verifiedDate', v_verified_date,
    'nextEligibility', v_next_elig
  );
end;
$$;
