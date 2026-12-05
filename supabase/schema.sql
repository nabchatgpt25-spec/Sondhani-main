-- Sondhani SZMC Blood Donor Platform - Supabase PostgreSQL Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor.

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
  is_verified_donor boolean not null default true,
  joined_date text not null,
  created_at timestamptz not null default now()
);

-- Safe migration columns for existing deployments
alter table public.donors add column if not exists auth_user_id text;
alter table public.donors add column if not exists role text not null default 'donor';
alter table public.donors add column if not exists account_status text not null default 'active';
alter table public.donors add column if not exists last_seen_at text;

create table if not exists public.blood_requests (
  id text primary key,
  requester_name text not null,
  contact_phone text not null,
  blood_group text not null,
  units_required integer not null default 1,
  hospital_location text not null,
  required_date text not null,
  required_time text not null,
  urgency text not null default 'normal',
  additional_info text,
  status text not null default 'verified',
  verified_by text,
  created_at text not null,
  responses_count integer not null default 0
);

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
  action_url text
);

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

-- Enable Row Level Security so public client keys cannot bypass the backend API.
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
