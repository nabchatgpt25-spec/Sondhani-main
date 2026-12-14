import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const schemaSql = fs.readFileSync(path.resolve('supabase/schema.sql'), 'utf8');
const verifySql = fs.readFileSync(path.resolve('supabase/verify.sql'), 'utf8');

const EXPECTED_TABLES = [
  'donors',
  'blood_requests',
  'donation_records',
  'certificates',
  'community_posts',
  'donation_camps',
  'notifications',
  'notices',
  'site_settings',
  'user_activity_logs',
  'admin_audit_logs',
  'camp_registrations',
  'post_likes',
  'post_comments',
  'request_pledges',
  'donor_contact_requests',
  'notification_reads',
];

const migration0005Sql = fs.readFileSync(
  path.resolve('supabase/migrations/0005_p0_security_and_integrity.sql'),
  'utf8'
);

const EXPECTED_FKS = [
  'fk_donation_records_donor',
  'fk_certificates_donor',
  'fk_camp_reg_camp',
  'fk_post_likes_post',
  'fk_post_comments_post',
  'fk_request_pledges_request',
  'fk_blood_requests_requester',
  'fk_community_posts_author',
  'fk_post_comments_author',
  'fk_camp_reg_donor',
  'fk_post_likes_donor',
  'fk_request_pledges_donor',
  'fk_contact_requests_target',
  'fk_contact_requests_requester',
  'fk_notification_reads_donor',
];

const EXPECTED_INDEXES = [
  'idx_donors_unique_email_lower',
  'idx_donors_unique_auth_user_id',
  'idx_donors_blood_avail',
  'idx_donors_role',
  'idx_donors_donation_count',
  'idx_requests_status_urgency',
  'idx_requests_blood_group',
  'idx_donations_donor_status',
  'idx_donations_status',
  'idx_certs_donor',
  'idx_posts_author',
  'idx_post_comments_post',
  'idx_camp_registrations_donor',
  'idx_post_likes_donor',
  'idx_request_pledges_donor',
  'idx_notification_reads_donor',
  'idx_donor_contact_requests_target',
  'idx_notifications_user_read',
  'idx_notices_active',
  'idx_activity_created',
  'idx_audit_created',
];

const EXPECTED_BUCKETS = ['donor-avatars', 'donor-covers', 'community-media', 'donation-proofs'];

test('schema.sql declares all 17 tables with RLS enabled and service_role policies', () => {
  for (const tbl of EXPECTED_TABLES) {
    assert.match(schemaSql, new RegExp(`create table if not exists public\\.${tbl}\\b`));
    assert.match(schemaSql, new RegExp(`alter table public\\.${tbl} enable row level security;`));
    assert.match(schemaSql, new RegExp(`'${tbl}'`));
    assert.match(verifySql, new RegExp(`'${tbl}'`));
  }
  assert.match(schemaSql, /create policy auth_read_own_donor on public\.donors/);
  assert.match(schemaSql, /create policy auth_read_public_notices on public\.notices/);
  assert.match(schemaSql, /create policy auth_read_site_settings on public\.site_settings/);
});

test('schema.sql and migration 0005 use Warm Ivory + Manrope defaults for site_settings', () => {
  assert.match(schemaSql, /bg_canvas text not null default '#F7F5F1'/);
  assert.match(schemaSql, /accent_primary text not null default '#761D32'/);
  assert.match(schemaSql, /display_font text not null default 'Manrope'/);
  assert.match(migration0005Sql, /bg_canvas set default '#F7F5F1'/);
  assert.match(migration0005Sql, /accent_primary set default '#761D32'/);
});

test('schema.sql normalizes legacy PostgreSQL enums before applying check constraints', () => {
  const enumPos = schemaSql.indexOf("t.typtype = 'e'");
  const chkPos = schemaSql.indexOf('chk_donors_availability');
  assert.ok(enumPos !== -1, 'enum normalizer must exist');
  assert.ok(chkPos !== -1, 'availability check constraint must exist');
  assert.ok(enumPos < chkPos, 'enum normalization must execute before availability check constraint');
});

test('schema.sql and verify.sql cover all foreign keys, indexes, storage buckets, and atomic RPC', () => {
  for (const fk of EXPECTED_FKS) {
    assert.match(schemaSql, new RegExp(`add constraint ${fk}\\b`));
    assert.match(verifySql, new RegExp(`'${fk}'`));
  }
  for (const idx of EXPECTED_INDEXES) {
    assert.match(schemaSql, new RegExp(`index if not exists ${idx}\\b`));
    assert.match(verifySql, new RegExp(`'${idx}'`));
  }
  for (const bucket of EXPECTED_BUCKETS) {
    assert.match(schemaSql, new RegExp(`'${bucket}'`));
    assert.match(verifySql, new RegExp(`'${bucket}'`));
  }
  assert.match(schemaSql, /create or replace function public\.approve_donation_tx/);
  assert.match(schemaSql, /achievements = v_achievements/);
  assert.match(migration0005Sql, /achievements = v_achievements/);
  assert.match(schemaSql, /revoke all on function public\.approve_donation_tx.*from public, anon, authenticated/);
});
