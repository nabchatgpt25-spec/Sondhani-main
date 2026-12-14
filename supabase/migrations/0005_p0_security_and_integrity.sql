-- Migration 0005: P0 Security, Relational Integrity, Warm Ivory Site Defaults & Atomic Achievements RPC
-- Safe and idempotent on both fresh and existing deployments in Supabase SQL Editor.

-- 1. Align site_settings default palette & typography to Warm Ivory + Manrope
do $$
begin
  if to_regclass('public.site_settings') is not null then
    alter table public.site_settings alter column theme_mode set default 'light';
    alter table public.site_settings alter column bg_canvas set default '#F7F5F1';
    alter table public.site_settings alter column bg_surface set default '#FFFFFF';
    alter table public.site_settings alter column text_primary set default '#202A29';
    alter table public.site_settings alter column text_muted set default '#525E5C';
    alter table public.site_settings alter column accent_primary set default '#761D32';
    alter table public.site_settings alter column accent_secondary set default '#B92F45';
    alter table public.site_settings alter column border_subtle set default '#E2DDD5';
    alter table public.site_settings alter column display_font set default 'Manrope';
    alter table public.site_settings alter column border_radius set default 12;

    -- Upgrade untouched initial dark seed only; never overwrite custom Super Admin themes
    update public.site_settings
    set theme_mode = 'light',
        bg_canvas = '#F7F5F1',
        bg_surface = '#FFFFFF',
        text_primary = '#202A29',
        text_muted = '#525E5C',
        accent_primary = '#761D32',
        accent_secondary = '#B92F45',
        border_subtle = '#E2DDD5',
        display_font = case when display_font = 'Plus Jakarta Sans' then 'Manrope' else display_font end,
        border_radius = 12
    where id = 'global'
      and theme_mode = 'dark'
      and bg_canvas = '#07090E'
      and accent_primary = '#DC2626';
  end if;
end $$;

-- 2. Clean nullable requester_donor_id pointers that no longer match a donor record
do $$
begin
  if to_regclass('public.blood_requests') is not null and to_regclass('public.donors') is not null then
    update public.blood_requests br
    set requester_donor_id = null
    where br.requester_donor_id is not null
      and not exists (select 1 from public.donors d where d.id = br.requester_donor_id);
  end if;

  if to_regclass('public.donor_contact_requests') is not null and to_regclass('public.donors') is not null then
    update public.donor_contact_requests dcr
    set requester_donor_id = null
    where dcr.requester_donor_id is not null
      and not exists (select 1 from public.donors d where d.id = dcr.requester_donor_id);
  end if;
end $$;

-- 3. Add missing foreign key constraints safely and validate all FKs when clean
do $$
begin
  alter table public.blood_requests
    add constraint fk_blood_requests_requester
    foreign key (requester_donor_id) references public.donors(id) on delete set null not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.community_posts
    add constraint fk_community_posts_author
    foreign key (author_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.post_comments
    add constraint fk_post_comments_author
    foreign key (author_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.camp_registrations
    add constraint fk_camp_reg_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.post_likes
    add constraint fk_post_likes_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.request_pledges
    add constraint fk_request_pledges_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.donor_contact_requests
    add constraint fk_contact_requests_target
    foreign key (target_donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.donor_contact_requests
    add constraint fk_contact_requests_requester
    foreign key (requester_donor_id) references public.donors(id) on delete set null not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

do $$
begin
  alter table public.notification_reads
    add constraint fk_notification_reads_donor
    foreign key (donor_id) references public.donors(id) on delete cascade not valid;
exception when duplicate_object or datatype_mismatch or undefined_table then null;
end $$;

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

-- 4. Update approve_donation_tx to update donors.achievements JSONB atomically in the transaction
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
