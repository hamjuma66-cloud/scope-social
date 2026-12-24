-- Metadata for SCOPE Video Hub: member disclosure, format, genre,
-- country/language and destination filters.
alter table public.posts add column if not exists content_origin text not null default 'undisclosed';
alter table public.posts add column if not exists video_format text not null default 'other';
alter table public.posts add column if not exists video_genre text;
alter table public.posts add column if not exists video_country text;
alter table public.posts add column if not exists video_language text;
alter table public.posts add column if not exists video_destination text not null default 'feed';
alter table public.posts add column if not exists video_duration_seconds integer;
alter table public.posts drop constraint if exists posts_content_origin_check;
alter table public.posts add constraint posts_content_origin_check check(content_origin in('human_created','ai_generated','ai_assisted','undisclosed'));
alter table public.posts drop constraint if exists posts_video_format_check;
alter table public.posts add constraint posts_video_format_check check(video_format in('short','long','film','series','documentary','other'));
alter table public.posts drop constraint if exists posts_video_destination_check;
alter table public.posts add constraint posts_video_destination_check check(video_destination in('feed','reels','film_hub','learning','portfolio','other'));
alter table public.posts drop constraint if exists posts_video_duration_check;
alter table public.posts add constraint posts_video_duration_check check(video_duration_seconds is null or video_duration_seconds between 0 and 86400);
create index if not exists posts_video_discovery_idx on public.posts(content_origin,video_format,video_genre,video_country,video_language,video_destination,created_at desc) where video_url is not null or image_url ~* '\\.(mp4|webm|mov|m4v)(\\?|$)';
