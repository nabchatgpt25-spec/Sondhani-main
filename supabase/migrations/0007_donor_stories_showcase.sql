-- Migration 0007: Sondhani Originals Donor Stories Showcase Columns & Index
-- Safe, idempotent migration covering original YouTube video story fields + showcase extensions.

alter table public.community_posts add column if not exists video_url text;
alter table public.community_posts add column if not exists video_id text;
alter table public.community_posts add column if not exists video_title text;
alter table public.community_posts add column if not exists video_category text;
alter table public.community_posts add column if not exists video_donor_name text;
alter table public.community_posts add column if not exists video_donor_batch text;
alter table public.community_posts add column if not exists is_featured_story boolean not null default false;
alter table public.community_posts add column if not exists is_published boolean not null default true;
alter table public.community_posts add column if not exists show_in_feed boolean not null default true;

-- New showcase columns for pixel-exact Donor Stories gallery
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

-- Ensure post_type constraint permits video_story
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'community_posts_post_type_check'
      and conrelid = 'public.community_posts'::regclass
  ) then
    alter table public.community_posts drop constraint community_posts_post_type_check;
  end if;
  alter table public.community_posts
    add constraint community_posts_post_type_check
    check (post_type in ('story','achievement','volunteer','discussion','announcement','certificate','video_story','general')) not valid;
end $$;

create index if not exists idx_posts_video_stories
  on public.community_posts (post_type, is_published, is_featured_story, created_at desc);

notify pgrst, 'reload schema';
