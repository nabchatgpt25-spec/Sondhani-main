-- 0006_super_admin_studio.sql
-- Zero-Code Super Admin Control Center persistence schema for Sondhani SZMC

create table if not exists public.cms_drafts (
  id text primary key default 'global',
  draft_json jsonb not null default '{}'::jsonb,
  published_json jsonb not null default '{}'::jsonb,
  published_version integer not null default 1,
  has_unpublished_changes boolean not null default false,
  updated_by text,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_versions (
  id text primary key,
  version_number integer not null unique,
  note text not null default '',
  summary text not null default '',
  author_email text not null default 'system',
  bundle_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.custom_pages (
  id text primary key,
  slug text not null unique,
  title text not null,
  seo_title text,
  seo_description text,
  seo_image text,
  visibility text not null default 'public' check (visibility in ('public', 'donors', 'staff')),
  is_published boolean not null default true,
  blocks_json jsonb not null default '[]'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.navigation_menus (
  id text primary key default 'global',
  header_links jsonb not null default '[]'::jsonb,
  mobile_links jsonb not null default '[]'::jsonb,
  footer_columns jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.feature_flags (
  key text primary key,
  label text not null,
  description text not null default '',
  mode text not null default 'live' check (mode in ('live', 'hidden', 'staff_only', 'maintenance')),
  maintenance_message text not null default '',
  protected_core boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_forms (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null default '',
  access_mode text not null default 'public' check (access_mode in ('public', 'signed_in')),
  submit_label text not null default 'Submit',
  confirmation_message text not null default 'Thank you for your submission.',
  is_active boolean not null default true,
  notify_staff boolean not null default true,
  fields_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.form_submissions (
  id text primary key,
  form_id text not null references public.custom_forms(id) on delete cascade,
  form_title text not null,
  submitted_by_id text,
  submitted_by_email text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'approved', 'archived')),
  data_json jsonb not null default '{}'::jsonb,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index if not exists idx_form_submissions_form_status on public.form_submissions (form_id, status, created_at desc);

create table if not exists public.custom_collections (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null default '',
  display_mode text not null default 'card_grid' check (display_mode in ('card_grid', 'table', 'accordion')),
  visibility text not null default 'public' check (visibility in ('public', 'donors', 'staff')),
  primary_field_key text not null,
  secondary_field_key text,
  fields_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.collection_items (
  id text primary key,
  collection_id text not null references public.custom_collections(id) on delete cascade,
  order_index integer not null default 0,
  data_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index if not exists idx_collection_items_collection_order on public.collection_items (collection_id, order_index asc);

create table if not exists public.scheduled_campaigns (
  id text primary key,
  title text not null,
  message text not null,
  cta_label text,
  cta_target_type text,
  cta_target_value text,
  placement text not null default 'banner' check (placement in ('banner', 'slide_in', 'modal')),
  tone text not null default 'info' check (tone in ('info', 'urgent', 'success')),
  audience text not null default 'all' check (audience in ('all', 'guests', 'donors')),
  target_pages jsonb not null default '["all"]'::jsonb,
  start_at timestamptz,
  end_at timestamptz,
  dwell_seconds integer not null default 10,
  frequency_cap text not null default 'once_per_session',
  is_active boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_templates (
  id text primary key,
  name text not null,
  title_template text not null,
  body_template text not null,
  type text not null default 'system' check (type in ('system', 'notice', 'emergency')),
  updated_at timestamptz not null default now()
);

create table if not exists public.automation_rules (
  id text primary key,
  name text not null,
  trigger_event text not null,
  enabled boolean not null default true,
  template_id text references public.notification_templates(id) on delete set null,
  channel text not null default 'admin_inbox' check (channel in ('in_app_broadcast', 'admin_inbox', 'webhook')),
  target_form_id text,
  webhook_url text,
  last_triggered_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.recycle_bin_entries (
  id text primary key,
  entity_type text not null,
  entity_table text not null,
  entity_id text not null,
  label text not null,
  snapshot_json jsonb not null default '{}'::jsonb,
  deleted_by text not null,
  reason text,
  deleted_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days')
);

create index if not exists idx_recycle_bin_expires on public.recycle_bin_entries (expires_at);

create table if not exists public.admin_permission_profiles (
  id text primary key,
  name text not null,
  description text not null default '',
  matrix_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_permission_assignments (
  donor_id text primary key,
  profile_id text not null references public.admin_permission_profiles(id) on delete cascade,
  assigned_by text,
  assigned_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id text primary key,
  name text not null,
  url text not null,
  mime_type text not null default 'image/jpeg',
  size_bytes integer not null default 0,
  tags jsonb not null default '[]'::jsonb,
  uploaded_by text,
  uploaded_at timestamptz not null default now()
);

alter table public.cms_drafts enable row level security;
alter table public.cms_versions enable row level security;
alter table public.custom_pages enable row level security;
alter table public.navigation_menus enable row level security;
alter table public.feature_flags enable row level security;
alter table public.custom_forms enable row level security;
alter table public.form_submissions enable row level security;
alter table public.custom_collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.scheduled_campaigns enable row level security;
alter table public.notification_templates enable row level security;
alter table public.automation_rules enable row level security;
alter table public.recycle_bin_entries enable row level security;
alter table public.admin_permission_profiles enable row level security;
alter table public.user_permission_assignments enable row level security;
alter table public.media_assets enable row level security;

-- Public read access is served cleanly via Express server endpoints enforcing visibility & role rules.
-- Service role bypasses RLS for verified server-side admin operations.
grant all on public.cms_drafts to service_role;
grant all on public.cms_versions to service_role;
grant all on public.custom_pages to service_role;
grant all on public.navigation_menus to service_role;
grant all on public.feature_flags to service_role;
grant all on public.custom_forms to service_role;
grant all on public.form_submissions to service_role;
grant all on public.custom_collections to service_role;
grant all on public.collection_items to service_role;
grant all on public.scheduled_campaigns to service_role;
grant all on public.notification_templates to service_role;
grant all on public.automation_rules to service_role;
grant all on public.recycle_bin_entries to service_role;
grant all on public.admin_permission_profiles to service_role;
grant all on public.user_permission_assignments to service_role;
grant all on public.media_assets to service_role;
