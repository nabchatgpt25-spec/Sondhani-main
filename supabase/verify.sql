-- Sondhani SZMC Supabase Verification Suite (Read-Only)
-- Run in Supabase Dashboard -> SQL Editor AFTER running supabase/schema.sql.
-- Returns one row per check with status = 'PASS' or 'FAIL'.

with expected_tables(name) as (
  values
    ('donors'),
    ('blood_requests'),
    ('donation_records'),
    ('certificates'),
    ('community_posts'),
    ('donation_camps'),
    ('notifications'),
    ('notices'),
    ('site_settings'),
    ('user_activity_logs'),
    ('admin_audit_logs'),
    ('camp_registrations'),
    ('post_likes'),
    ('post_comments'),
    ('request_pledges'),
    ('donor_contact_requests'),
    ('notification_reads')
),
expected_fks(name, tbl) as (
  values
    ('fk_donation_records_donor', 'donation_records'),
    ('fk_certificates_donor', 'certificates'),
    ('fk_camp_reg_camp', 'camp_registrations'),
    ('fk_post_likes_post', 'post_likes'),
    ('fk_post_comments_post', 'post_comments'),
    ('fk_request_pledges_request', 'request_pledges'),
    ('fk_blood_requests_requester', 'blood_requests'),
    ('fk_community_posts_author', 'community_posts'),
    ('fk_post_comments_author', 'post_comments'),
    ('fk_camp_reg_donor', 'camp_registrations'),
    ('fk_post_likes_donor', 'post_likes'),
    ('fk_request_pledges_donor', 'request_pledges'),
    ('fk_contact_requests_target', 'donor_contact_requests'),
    ('fk_contact_requests_requester', 'donor_contact_requests'),
    ('fk_notification_reads_donor', 'notification_reads')
),
expected_chks(name, tbl) as (
  values
    ('chk_donors_blood_group', 'donors'),
    ('chk_donors_role', 'donors'),
    ('chk_donors_account_status', 'donors'),
    ('chk_donors_availability', 'donors'),
    ('chk_donors_privacy', 'donors'),
    ('chk_donors_contact_pref', 'donors'),
    ('chk_requests_urgency', 'blood_requests'),
    ('chk_requests_status', 'blood_requests'),
    ('chk_donations_status', 'donation_records'),
    ('chk_posts_type', 'community_posts'),
    ('chk_camps_status', 'donation_camps'),
    ('chk_notices_severity', 'notices')
),
expected_indexes(name) as (
  values
    ('idx_donors_unique_email_lower'),
    ('idx_donors_unique_auth_user_id'),
    ('idx_donors_blood_avail'),
    ('idx_donors_role'),
    ('idx_donors_donation_count'),
    ('idx_requests_status_urgency'),
    ('idx_requests_blood_group'),
    ('idx_donations_donor_status'),
    ('idx_donations_status'),
    ('idx_certs_donor'),
    ('idx_posts_author'),
    ('idx_post_comments_post'),
    ('idx_camp_registrations_donor'),
    ('idx_post_likes_donor'),
    ('idx_request_pledges_donor'),
    ('idx_notification_reads_donor'),
    ('idx_donor_contact_requests_target'),
    ('idx_notifications_user_read'),
    ('idx_notices_active'),
    ('idx_activity_created'),
    ('idx_audit_created')
),
expected_buckets(name) as (
  values
    ('donor-avatars'),
    ('donor-covers'),
    ('community-media'),
    ('donation-proofs')
)

select
  'table' as check_group,
  t.name as object_name,
  case when to_regclass('public.' || t.name) is not null then 'PASS' else 'FAIL' end as status,
  case when to_regclass('public.' || t.name) is not null then 'Table exists' else 'Missing table public.' || t.name end as detail
from expected_tables t

union all

select
  'column_type' as check_group,
  'donors.availability_status' as object_name,
  case when c.data_type = 'text' then 'PASS' else 'FAIL' end as status,
  'data_type=' || coalesce(c.data_type, 'missing') || ', udt=' || coalesce(c.udt_name, 'missing') as detail
from (
  select data_type, udt_name
  from information_schema.columns
  where table_schema = 'public' and table_name = 'donors' and column_name = 'availability_status'
) c

union all

select
  'rls_enabled' as check_group,
  t.name as object_name,
  case when pgc.relrowsecurity then 'PASS' else 'FAIL' end as status,
  case when pgc.relrowsecurity then 'RLS enabled' else 'RLS NOT enabled on public.' || t.name end as detail
from expected_tables t
left join pg_class pgc on pgc.relname = t.name
left join pg_namespace pgn on pgn.oid = pgc.relnamespace and pgn.nspname = 'public'

union all

select
  'rls_service_policy' as check_group,
  'service_role_all_' || t.name as object_name,
  case when pol.policyname is not null then 'PASS' else 'FAIL' end as status,
  case when pol.policyname is not null then 'Policy active' else 'Missing service_role policy on ' || t.name end as detail
from expected_tables t
left join pg_policies pol
  on pol.schemaname = 'public'
  and pol.tablename = t.name
  and pol.policyname = 'service_role_all_' || t.name

union all

select
  'rls_scoped_policy' as check_group,
  p.policy_name as object_name,
  case when pol.policyname is not null then 'PASS' else 'FAIL' end as status,
  case when pol.policyname is not null then 'Policy active on ' || p.tbl else 'Missing scoped policy on ' || p.tbl end as detail
from (
  values
    ('auth_read_own_donor', 'donors'),
    ('auth_read_public_notices', 'notices'),
    ('auth_read_site_settings', 'site_settings')
) as p(policy_name, tbl)
left join pg_policies pol
  on pol.schemaname = 'public'
  and pol.tablename = p.tbl
  and pol.policyname = p.policy_name

union all

select
  'foreign_key' as check_group,
  f.name as object_name,
  case when con.conname is not null then 'PASS' else 'FAIL' end as status,
  case when con.conname is not null then 'FK present on ' || f.tbl else 'Missing FK ' || f.name || ' on ' || f.tbl end as detail
from expected_fks f
left join pg_class c on c.relname = f.tbl
left join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_constraint con on con.conrelid = c.oid and con.conname = f.name and con.contype = 'f'

union all

select
  'check_constraint' as check_group,
  chk.name as object_name,
  case when con.conname is not null then 'PASS' else 'FAIL' end as status,
  case when con.conname is not null then 'Check constraint present on ' || chk.tbl else 'Missing check ' || chk.name || ' on ' || chk.tbl end as detail
from expected_chks chk
left join pg_class c on c.relname = chk.tbl
left join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_constraint con on con.conrelid = c.oid and con.conname = chk.name and con.contype = 'c'

union all

select
  'index' as check_group,
  idx.name as object_name,
  case when pgi.indexname is not null then 'PASS' else 'FAIL' end as status,
  case when pgi.indexname is not null then 'Index exists' else 'Missing index ' || idx.name end as detail
from expected_indexes idx
left join pg_indexes pgi on pgi.schemaname = 'public' and pgi.indexname = idx.name

union all

select
  'storage_bucket' as check_group,
  b.name as object_name,
  case when sb.id is not null then 'PASS' else 'FAIL' end as status,
  case when sb.id is not null then 'Bucket exists (public=' || sb.public::text || ')' else 'Missing bucket ' || b.name end as detail
from expected_buckets b
left join storage.buckets sb on sb.id = b.name

union all

select
  'rpc_and_sequence' as check_group,
  item.name as object_name,
  case when item.ok then 'PASS' else 'FAIL' end as status,
  item.detail
from (
  values
    ('public.approve_donation_tx', to_regprocedure('public.approve_donation_tx(text,text,text,text)') is not null, 'Transactional verification RPC'),
    ('public.certificate_serial_seq', to_regclass('public.certificate_serial_seq') is not null, 'Certificate serial sequence')
) as item(name, ok, detail)

order by
  case when status = 'FAIL' then 0 else 1 end,
  check_group,
  object_name;
