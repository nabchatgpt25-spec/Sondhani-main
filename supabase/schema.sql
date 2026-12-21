-- Sondhani SZMC Blood Donor Platform - Hardened Supabase PostgreSQL Schema
-- Idempotent: Safe to run in Supabase Dashboard -> SQL Editor on fresh or existing databases.

do $$
begin
  create extension if not exists pgcrypto;
exception when others then null;
end $$;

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
alter table public.donors add column if not exists full_name text not null default 'Sondhani Donor';
alter table public.donors add column if not exists blood_group text not null default 'O+';
alter table public.donors add column if not exists batch text not null default 'SZMC';
alter table public.donors add column if not exists district_area text not null default 'SZMC Campus, Bogura';
alter table public.donors add column if not exists avatar_url text not null default '';
alter table public.donors add column if not exists cover_url text;
alter table public.donors add column if not exists availability_status text not null default 'available';
alter table public.donors add column if not exists last_donation_date text;
alter table public.donors add column if not exists estimated_next_eligibility text not null default 'Ready';
alter table public.donors add column if not exists donation_count integer not null default 0;
alter table public.donors add column if not exists certificates_count integer not null default 0;
alter table public.donors add column if not exists privacy_level text not null default 'public';
alter table public.donors add column if not exists contact_preference text not null default 'allow_request';
alter table public.donors add column if not exists phone_number text not null default '';
alter table public.donors add column if not exists email text not null default '';
alter table public.donors add column if not exists bio text;
alter table public.donors add column if not exists achievements jsonb not null default '[]'::jsonb;
alter table public.donors add column if not exists is_verified_donor boolean not null default false;
alter table public.donors alter column is_verified_donor set default false;
alter table public.donors add column if not exists joined_date text not null default '';
alter table public.donors add column if not exists created_at timestamptz not null default now();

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
alter table public.blood_requests add column if not exists units_required integer not null default 1;
alter table public.blood_requests add column if not exists additional_info text;
alter table public.blood_requests add column if not exists verified_by text;
alter table public.blood_requests add column if not exists responses_count integer not null default 0;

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
  verification_notes text,
  proof_url text,
  created_at timestamptz not null default now()
);

alter table public.donation_records add column if not exists proof_url text;
alter table public.donation_records add column if not exists created_at timestamptz not null default now();

create table if not exists public.certificates (
  id text primary key,
  donor_id text not null,
  donor_name text not null,
  achievement_name text not null,
  verified_donation_count integer not null,
  issue_date text not null,
  authorized_signer text not null,
  qr_code_url text not null,
  created_at timestamptz not null default now()
);

alter table public.certificates add column if not exists created_at timestamptz not null default now();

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
  timestamp text not null,
  created_at timestamptz not null default now()
);

alter table public.community_posts add column if not exists image_url text;
alter table public.community_posts add column if not exists visibility text not null default 'community';
alter table public.community_posts add column if not exists is_pinned boolean not null default false;
alter table public.community_posts add column if not exists reactions jsonb not null default '{}'::jsonb;
alter table public.community_posts add column if not exists mentions jsonb not null default '[]'::jsonb;
alter table public.community_posts add column if not exists created_at timestamptz not null default now();
alter table public.community_posts add column if not exists video_url text;
alter table public.community_posts add column if not exists video_id text;
alter table public.community_posts add column if not exists video_title text;
alter table public.community_posts add column if not exists video_category text;
alter table public.community_posts add column if not exists video_donor_name text;
alter table public.community_posts add column if not exists video_donor_batch text;
alter table public.community_posts add column if not exists is_featured_story boolean not null default false;
alter table public.community_posts add column if not exists is_published boolean not null default true;
alter table public.community_posts add column if not exists show_in_feed boolean not null default true;
alter table public.community_posts add column if not exists video_duration text;
alter table public.community_posts add column if not exists video_series_label text;
alter table public.community_posts add column if not exists views_count integer not null default 0;
alter table public.community_posts add column if not exists overlay_line_1 text;
alter table public.community_posts add column if not exists overlay_line_2 text;
alter table public.community_posts add column if not exists overlay_accent text;
alter table public.community_posts add column if not exists show_overlay_text boolean not null default true;
alter table public.community_posts add column if not exists featured_donor_id text;
alter table public.community_posts add column if not exists featured_quote text;
alter table public.community_posts add column if not exists featured_portrait_url text;
alter table public.community_posts add column if not exists featured_donation_label text;
alter table public.community_posts add column if not exists featured_cta_label text;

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
  is_registered boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.donation_camps add column if not exists created_at timestamptz not null default now();

create table if not exists public.notifications (
  id text primary key,
  user_id text not null,
  type text not null,
  title text not null,
  message text not null,
  timestamp text not null,
  is_read boolean not null default false,
  action_url text,
  entity_id text,
  created_at timestamptz not null default now()
);

alter table public.notifications add column if not exists entity_id text;
alter table public.notifications add column if not exists created_at timestamptz not null default now();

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
  theme_mode text not null default 'light',
  bg_canvas text not null default '#F7F5F1',
  bg_surface text not null default '#FFFFFF',
  text_primary text not null default '#202A29',
  text_muted text not null default '#525E5C',
  accent_primary text not null default '#761D32',
  accent_secondary text not null default '#B92F45',
  border_subtle text not null default '#E2DDD5',
  display_font text not null default 'Manrope',
  body_font text not null default 'DM Sans',
  mono_font text not null default 'JetBrains Mono',
  font_scale numeric not null default 1,
  border_radius integer not null default 12,
  brand_name text not null default 'SONDHANI',
  brand_subtext text not null default 'SZMC Unit, Bogura',
  hero_headline text not null default 'One Donation.',
  hero_highlight text not null default 'A Possibility of Life.',
  hero_subheadline text not null default 'Connect with verified SZMC medical blood donors, respond to critical hospital emergency requests, track your verified donation journey, and strengthen our medical campus community.',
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

create table if not exists public.post_reactions (
  post_id text not null,
  donor_id text not null,
  reaction_type text not null default 'like',
  created_at timestamptz not null default now(),
  primary key (post_id, donor_id)
);

create table if not exists public.post_bookmarks (
  post_id text not null,
  donor_id text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, donor_id)
);

create table if not exists public.donor_follows (
  follower_id text not null,
  following_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create table if not exists public.donor_blocks (
  blocker_id text not null,
  blocked_id text not null,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

create table if not exists public.community_reports (
  id text primary key,
  post_id text not null,
  comment_id text,
  reporter_donor_id text not null,
  reporter_name text not null,
  target_donor_id text not null,
  target_name text not null,
  reason text not null,
  details text,
  status text not null default 'open',
  post_excerpt text,
  resolved_by text,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 3. LEGACY ENUM NORMALIZATION, CONSTRAINTS, SEQUENCES & INDEXES
-- =========================================================

-- Safely convert any pre-existing PostgreSQL ENUM columns (e.g. donor_availability_status)
-- to text so all canonical status values ('ineligible', etc.) and CHECK constraints succeed.
do $$
declare
  pol record;
  col_rec record;
  chk_rec record;
  idx_rec record;
  app_tables text[] := array[
    'donors','blood_requests','donation_records','certificates','community_posts',
    'donation_camps','notifications','notices','site_settings',
    'user_activity_logs','admin_audit_logs','camp_registrations',
    'post_likes','post_comments','request_pledges','donor_contact_requests','notification_reads'
  ];
  new_default text;
begin
  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    join pg_type t on t.oid = a.atttypid
    where n.nspname = 'public'
      and c.relname = any(app_tables)
      and (
        t.typtype = 'e'
        or (t.typtype = 'd' and exists (select 1 from pg_type bt where bt.oid = t.typbasetype and bt.typtype = 'e'))
      )
  ) then
    -- Drop existing policies on app tables first so enum columns are not policy-locked; Section 4 recreates all policies.
    for pol in
      select schemaname, tablename, policyname
      from pg_policies
      where schemaname = 'public'
        and tablename = any(app_tables)
    loop
      execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    end loop;

    for col_rec in
      select c.oid as relid, c.relname as tbl, a.attnum, a.attname as col
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
      join pg_type t on t.oid = a.atttypid
      where n.nspname = 'public'
        and c.relname = any(app_tables)
        and (
          t.typtype = 'e'
          or (t.typtype = 'd' and exists (select 1 from pg_type bt where bt.oid = t.typbasetype and bt.typtype = 'e'))
        )
    loop
      for chk_rec in
        select c.conname
        from pg_constraint c
        where c.conrelid = col_rec.relid
          and c.contype = 'c'
          and (
            col_rec.attnum = any(coalesce(c.conkey, array[]::smallint[]))
            or exists (
              select 1 from pg_depend d
              where d.classid = 'pg_constraint'::regclass
                and d.objid = c.oid
                and d.refobjid = col_rec.relid
                and d.refobjsubid = col_rec.attnum
            )
          )
      loop
        execute format('alter table public.%I drop constraint if exists %I', col_rec.tbl, chk_rec.conname);
      end loop;

      for idx_rec in
        select ic.relname as idx_name
        from pg_index i
        join pg_class ic on ic.oid = i.indexrelid
        where i.indrelid = col_rec.relid
          and not i.indisprimary
          and (i.indpred is not null or i.indexprs is not null)
          and exists (
            select 1 from pg_depend d
            where d.objid = i.indexrelid
              and d.refobjid = col_rec.relid
              and d.refobjsubid = col_rec.attnum
          )
      loop
        execute format('drop index if exists public.%I', idx_rec.idx_name);
      end loop;

      execute format('alter table public.%I alter column %I drop default', col_rec.tbl, col_rec.col);
      execute format('alter table public.%I alter column %I type text using %I::text', col_rec.tbl, col_rec.col, col_rec.col);

      new_default := case
        when col_rec.tbl = 'donors' and col_rec.col = 'role' then '''donor'''
        when col_rec.tbl = 'donors' and col_rec.col = 'account_status' then '''active'''
        when col_rec.tbl = 'donors' and col_rec.col = 'blood_group' then '''O+'''
        when col_rec.tbl = 'donors' and col_rec.col = 'availability_status' then '''available'''
        when col_rec.tbl = 'donors' and col_rec.col = 'privacy_level' then '''public'''
        when col_rec.tbl = 'donors' and col_rec.col = 'contact_preference' then '''allow_request'''
        when col_rec.tbl = 'blood_requests' and col_rec.col = 'urgency' then '''normal'''
        when col_rec.tbl = 'blood_requests' and col_rec.col = 'status' then '''pending'''
        when col_rec.tbl = 'donation_records' and col_rec.col = 'status' then '''pending'''
        when col_rec.tbl = 'community_posts' and col_rec.col = 'post_type' then '''general'''
        when col_rec.tbl = 'donation_camps' and col_rec.col = 'status' then '''upcoming'''
        when col_rec.tbl = 'notices' and col_rec.col = 'severity' then '''info'''
        when col_rec.tbl = 'site_settings' and col_rec.col = 'theme_mode' then '''light'''
        else null
      end;

      if new_default is not null then
        execute format('alter table public.%I alter column %I set default %s', col_rec.tbl, col_rec.col, new_default);
      end if;
    end loop;
  end if;
end $$;

-- Normalize any legacy availability labels from older schemas now that availability_status is text
update public.donors
set availability_status = 'ineligible'
where availability_status in ('cooldown', 'unavailable', 'not_available');

create sequence if not exists public.certificate_serial_seq start 200;

do $$
begin
  alter table public.donors add constraint chk_donors_blood_group
    check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_role
    check (role in ('donor','admin','super_admin')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_account_status
    check (account_status in ('active','suspended')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donors drop constraint if exists chk_donors_availability;
  alter table public.donors add constraint chk_donors_availability
    check (availability_status in ('available','ineligible','inactive')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_privacy
    check (privacy_level in ('public','limited','private')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donors add constraint chk_donors_contact_pref
    check (contact_preference in ('allow_request','hide_contact')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.blood_requests add constraint chk_requests_urgency
    check (urgency in ('normal','urgent','critical')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.blood_requests add constraint chk_requests_status
    check (status in ('pending','verified','active','partially_fulfilled','fulfilled','rejected','expired')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donation_records add constraint chk_donations_status
    check (status in ('pending','verified','rejected')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.community_posts drop constraint if exists chk_posts_type;
  alter table public.community_posts add constraint chk_posts_type
    check (post_type in ('story','achievement','volunteer','discussion','announcement','certificate','video_story','general')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.donation_camps drop constraint if exists chk_camps_status;
  alter table public.donation_camps add constraint chk_camps_status
    check (status in ('upcoming','live','completed')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

do $$
begin
  alter table public.notices add constraint chk_notices_severity
    check (severity in ('info','urgent','critical')) not valid;
exception when duplicate_object or check_violation then null;
end $$;

-- Foreign key integrity added safely
do $$
begin
  alter table public.donation_records
    add constraint fk_donation_records_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.certificates
    add constraint fk_certificates_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.camp_registrations
    add constraint fk_camp_reg_camp
    foreign key (camp_id) references public.donation_camps(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.post_likes
    add constraint fk_post_likes_post
    foreign key (post_id) references public.community_posts(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.post_comments
    add constraint fk_post_comments_post
    foreign key (post_id) references public.community_posts(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.request_pledges
    add constraint fk_request_pledges_request
    foreign key (request_id) references public.blood_requests(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.blood_requests
    add constraint fk_blood_requests_requester
    foreign key (requester_donor_id) references public.donors(id) on delete set null not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.community_posts
    add constraint fk_community_posts_author
    foreign key (author_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.post_comments
    add constraint fk_post_comments_author
    foreign key (author_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.camp_registrations
    add constraint fk_camp_reg_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.post_likes
    add constraint fk_post_likes_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.request_pledges
    add constraint fk_request_pledges_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.donor_contact_requests
    add constraint fk_contact_requests_target
    foreign key (target_donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.donor_contact_requests
    add constraint fk_contact_requests_requester
    foreign key (requester_donor_id) references public.donors(id) on delete set null not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

do $$
begin
  alter table public.notification_reads
    add constraint fk_notification_reads_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch then null;
end $$;

-- Guarded validation of foreign keys when existing rows are clean
do $$
declare
  fk_rec record;
begin
  for fk_rec in
    select * from (values
      ('donation_records', 'fk_donation_records_donor'),
      ('certificates', 'fk_certificates_donor'),
      ('camp_registrations', 'fk_camp_reg_camp'),
      ('post_likes', 'fk_post_likes_post'),
      ('post_comments', 'fk_post_comments_post'),
      ('request_pledges', 'fk_request_pledges_request'),
      ('blood_requests', 'fk_blood_requests_requester'),
      ('community_posts', 'fk_community_posts_author'),
      ('post_comments', 'fk_post_comments_author'),
      ('camp_registrations', 'fk_camp_reg_donor'),
      ('post_likes', 'fk_post_likes_donor'),
      ('request_pledges', 'fk_request_pledges_donor'),
      ('donor_contact_requests', 'fk_contact_requests_target'),
      ('donor_contact_requests', 'fk_contact_requests_requester'),
      ('notification_reads', 'fk_notification_reads_donor')
    ) as t(tbl, con)
  loop
    begin
      execute format('alter table public.%I validate constraint %I', fk_rec.tbl, fk_rec.con);
    exception when others then
      raise notice 'Deferred validation for % on %: %', fk_rec.con, fk_rec.tbl, sqlerrm;
    end;
  end loop;
end $$;

-- Unique & Secondary Indexes
do $$
begin
  create unique index if not exists idx_donors_unique_email_lower
    on public.donors (lower(email)) where email <> '';
exception when others then
  raise notice 'Skipping idx_donors_unique_email_lower: %', sqlerrm;
end $$;

do $$
begin
  create unique index if not exists idx_donors_unique_auth_user_id
    on public.donors (auth_user_id) where auth_user_id is not null;
exception when others then
  raise notice 'Skipping idx_donors_unique_auth_user_id: %', sqlerrm;
end $$;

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

create index if not exists idx_posts_video_stories
  on public.community_posts (post_type, is_published, is_featured_story, created_at desc);

create index if not exists idx_post_comments_post
  on public.post_comments (post_id, created_at asc);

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

create index if not exists idx_notifications_user_read
  on public.notifications (user_id, is_read);

create index if not exists idx_notices_active
  on public.notices (is_active, show_banner, created_at desc);

create index if not exists idx_activity_created
  on public.user_activity_logs (created_at desc, event_type);

create index if not exists idx_audit_created
  on public.admin_audit_logs (created_at desc, target_table);

-- Seed default global site settings row idempotently
insert into public.site_settings (id)
values ('global')
on conflict (id) do nothing;

-- =========================================================
-- 4. ROW LEVEL SECURITY POLICIES & GRANTS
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
alter table public.post_reactions enable row level security;
alter table public.post_bookmarks enable row level security;
alter table public.donor_follows enable row level security;
alter table public.donor_blocks enable row level security;
alter table public.community_reports enable row level security;

-- Grant full controlled backend access to service_role and block anonymous direct client access to sensitive tables
do $$
declare
  tbl text;
  all_tables text[] := array[
    'donors','blood_requests','donation_records','certificates','community_posts',
    'donation_camps','notifications','notices','site_settings',
    'user_activity_logs','admin_audit_logs','camp_registrations',
    'post_likes','post_comments','request_pledges','donor_contact_requests','notification_reads',
    'post_reactions','post_bookmarks','donor_follows','donor_blocks','community_reports'
  ];
begin
  foreach tbl in array all_tables loop
    execute format('revoke all on table public.%I from public, anon, authenticated', tbl);
    execute format('grant all privileges on table public.%I to service_role', tbl);
    execute format('drop policy if exists service_role_all_%I on public.%I', tbl, tbl);
    execute format(
      'create policy service_role_all_%I on public.%I for all to service_role using (true) with check (true)',
      tbl, tbl
    );
  end loop;
end $$;

-- Authenticated users can read only their own donor profile (requires auth_user_id match or verified JWT email)
drop policy if exists auth_read_own_donor on public.donors;
create policy auth_read_own_donor on public.donors
  for select to authenticated
  using (
    auth.uid()::text = auth_user_id::text
    or (
      coalesce((auth.jwt()->>'email_verified')::boolean, false) = true
      and lower(email) = lower(coalesce(auth.jwt()->>'email', ''))
    )
  );

drop policy if exists auth_read_public_notices on public.notices;
create policy auth_read_public_notices on public.notices
  for select to anon, authenticated
  using (is_active = true);

drop policy if exists auth_read_site_settings on public.site_settings;
create policy auth_read_site_settings on public.site_settings
  for select to anon, authenticated
  using (true);

-- Explicit SQL privilege grants so service_role has full access and direct client reads stay narrowly scoped
do $$
begin
  grant usage on schema public to anon, authenticated, service_role;
  grant select on public.donors to authenticated;
  grant select on public.notices to anon, authenticated;
  grant select on public.site_settings to anon, authenticated;
exception when insufficient_privilege then
  raise notice 'Skipping explicit table grants: %', sqlerrm;
end $$;

do $$
begin
  grant all privileges on all sequences in schema public to service_role;
  grant all privileges on all routines in schema public to service_role;
  alter default privileges in schema public grant all on tables to service_role;
  alter default privileges in schema public grant all on sequences to service_role;
  alter default privileges in schema public grant all on routines to service_role;
exception when insufficient_privilege then
  raise notice 'Skipping bulk schema/default grants: %', sqlerrm;
end $$;

-- =========================================================
-- 5. SUPABASE STORAGE BUCKETS & POLICIES (PRODUCTION MEDIA)
-- =========================================================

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

-- =========================================================
-- 6. TRANSACTIONAL DONATION VERIFICATION RPC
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
  v_don_date date;
  v_last_date date;
  v_latest_date date;
  v_next_elig_date date;
  v_next_elig text;
  v_next_status text;
  v_prev_count integer;
  v_new_count integer;
  v_cert_seq bigint;
  v_cert_id text;
  v_achievement_name text := 'VOLUNTARY BLOOD DONATION';
  v_achievements jsonb;
  v_tier record;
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
  v_don_date := case
    when v_don.date ~ '^\d{4}-\d{2}-\d{2}$' then v_don.date::date
    else current_date
  end;
  v_last_date := case
    when v_donor.last_donation_date ~ '^\d{4}-\d{2}-\d{2}$' then v_donor.last_donation_date::date
    else null
  end;
  v_latest_date := coalesce(greatest(v_last_date, v_don_date), v_don_date);
  v_next_elig_date := (v_latest_date + interval '90 days')::date;
  if current_date < v_next_elig_date then
    v_next_elig := to_char(v_next_elig_date, 'YYYY-MM-DD');
    v_next_status := case when v_donor.availability_status = 'inactive' then 'inactive' else 'ineligible' end;
  else
    v_next_elig := 'Ready';
    v_next_status := case when v_donor.availability_status = 'inactive' then 'inactive' else 'available' end;
  end if;
  v_verified_date := to_char(current_date, 'DD Mon YYYY');
  v_prev_count := greatest(0, coalesce(v_donor.donation_count, 0));
  v_new_count := v_prev_count + 1;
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

  v_achievements := case
    when jsonb_typeof(v_donor.achievements) = 'array' then v_donor.achievements
    else '[]'::jsonb
  end;

  for v_tier in
    select * from (values
      ('first_drop', 'FIRST DROP', '1 verified blood donation completed with Sondhani SZMC.', 1, 'common', 'Droplet'),
      ('bronze_donor', 'BRONZE DONOR', 'Completed 3 verified donations saving critical patients.', 3, 'bronze', 'Shield'),
      ('silver_donor', 'SILVER DONOR', 'Completed 5 verified blood donations for SZMC patients.', 5, 'silver', 'Award'),
      ('gold_donor', 'GOLD DONOR', 'Completed 7 verified donations with outstanding dedication.', 7, 'gold', 'Medal'),
      ('platinum_donor', 'PLATINUM DONOR', '10 verified donations honoring humanitarian excellence.', 10, 'platinum', 'Crown'),
      ('sondhani_hero', 'SONDHANI HERO', '15 verified donations. A pillar of life in the SZMC community.', 15, 'hero', 'Flame'),
      ('sondhani_legend', 'SONDHANI LEGEND', '25+ verified blood donations. An enduring humanitarian legacy.', 25, 'legend', 'Sparkles')
    ) as t(id, name, description, threshold, rarity, icon)
  loop
    if v_new_count >= v_tier.threshold and not exists (
      select 1 from jsonb_array_elements(v_achievements) elem where elem->>'id' = v_tier.id
    ) then
      v_achievements := v_achievements || jsonb_build_array(
        jsonb_build_object(
          'id', v_tier.id,
          'name', v_tier.name,
          'description', v_tier.description,
          'threshold', v_tier.threshold,
          'rarity', v_tier.rarity,
          'icon', v_tier.icon,
          'unlockedAt', v_today
        )
      );
    end if;
  end loop;

  v_cert_seq := nextval('public.certificate_serial_seq');
  v_cert_id := 'SDN-CERT-' || to_char(current_date, 'YYYY') || '-' || lpad(v_cert_seq::text, 6, '0');
  v_notif_id := 'notif-' || extract(epoch from clock_timestamp())::bigint::text || '-' || floor(random() * 1000)::int::text;

  update public.donors
  set donation_count = v_new_count,
      certificates_count = greatest(0, coalesce(v_donor.certificates_count, 0)) + 1,
      last_donation_date = to_char(v_latest_date, 'YYYY-MM-DD'),
      estimated_next_eligibility = v_next_elig,
      availability_status = v_next_status,
      achievements = v_achievements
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
    'prevCount', v_prev_count,
    'newCount', v_new_count,
    'verifiedDate', v_verified_date,
    'nextEligibility', v_next_elig
  );
end;
$$;

revoke all on function public.approve_donation_tx(text, text, text, text) from public, anon, authenticated;
grant execute on function public.approve_donation_tx(text, text, text, text) to service_role;

notify pgrst, 'reload schema';
