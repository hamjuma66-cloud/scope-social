alter table public.posts add column if not exists post_template text not null default 'plain';
alter table public.posts drop constraint if exists posts_post_template_check;
alter table public.posts add constraint posts_post_template_check check(post_template in('plain','sunset','ocean','lavender','forest','midnight'));