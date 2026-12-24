-- Repair missing member-facing policies and add supporting indexes.
drop index if exists public.comment_reactions_one_per_user;
drop index if exists public.scope_message_reactions_one_per_user;

create index if not exists comment_reactions_user_id_idx on public.comment_reactions(user_id);
create index if not exists scope_message_reactions_user_id_idx on public.scope_message_reactions(user_id);
create index if not exists scope_market_products_seller_idx on public.scope_market_products(seller_id);
create index if not exists scope_market_products_active_submitted_idx on public.scope_market_products(listing_status, submitted_at desc);
create index if not exists scope_market_product_comments_product_created_idx on public.scope_market_product_comments(product_id, created_at);
create index if not exists scope_market_product_comments_buyer_idx on public.scope_market_product_comments(buyer_id);
create index if not exists scope_market_product_interactions_user_product_idx on public.scope_market_product_interactions(user_id, product_id, interaction_type);
create index if not exists scope_market_product_interactions_product_idx on public.scope_market_product_interactions(product_id);
create index if not exists direct_messages_audio_url_idx on public.direct_messages(audio_url) where audio_url is not null;
create index if not exists community_messages_audio_url_idx on public.community_messages(audio_url) where audio_url is not null;
create index if not exists community_discussion_replies_audio_url_idx on public.community_discussion_replies(audio_url) where audio_url is not null;
create index if not exists scope_professional_cv_access_storage_path_idx on public.scope_professional_cv_access(storage_path);
create unique index if not exists scope_institution_requests_pending_unique
on public.scope_institution_requests(user_id,institution_key) where status='pending';

drop policy if exists scope_library_saved_select_own on public.scope_library_saved;
create policy scope_library_saved_select_own on public.scope_library_saved
for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists scope_library_saved_insert_own on public.scope_library_saved;
create policy scope_library_saved_insert_own on public.scope_library_saved
for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists scope_library_saved_delete_own on public.scope_library_saved;
create policy scope_library_saved_delete_own on public.scope_library_saved
for delete to authenticated using (user_id=(select auth.uid()));

drop policy if exists scope_institution_requests_select_own_or_admin on public.scope_institution_requests;
create policy scope_institution_requests_select_own_or_admin on public.scope_institution_requests
for select to authenticated using (user_id=(select auth.uid()) or public.scope_is_platform_admin() or public.scope_is_platform_owner());
drop policy if exists scope_institution_requests_insert_own on public.scope_institution_requests;
create policy scope_institution_requests_insert_own on public.scope_institution_requests
for insert to authenticated with check (user_id=(select auth.uid()) and status='pending');
drop policy if exists scope_institution_requests_admin_update on public.scope_institution_requests;
create policy scope_institution_requests_admin_update on public.scope_institution_requests
for update to authenticated using (public.scope_is_platform_admin() or public.scope_is_platform_owner())
with check (public.scope_is_platform_admin() or public.scope_is_platform_owner());

drop policy if exists scope_user_badges_read on public.scope_user_badges;
create policy scope_user_badges_read on public.scope_user_badges
for select to authenticated using (true);
drop policy if exists scope_user_badges_admin_insert on public.scope_user_badges;
create policy scope_user_badges_admin_insert on public.scope_user_badges
for insert to authenticated with check (public.scope_is_platform_admin() or public.scope_is_platform_owner());
drop policy if exists scope_user_badges_admin_update on public.scope_user_badges;
create policy scope_user_badges_admin_update on public.scope_user_badges
for update to authenticated using (public.scope_is_platform_admin() or public.scope_is_platform_owner())
with check (public.scope_is_platform_admin() or public.scope_is_platform_owner());
drop policy if exists scope_user_badges_admin_delete on public.scope_user_badges;
create policy scope_user_badges_admin_delete on public.scope_user_badges
for delete to authenticated using (public.scope_is_platform_admin() or public.scope_is_platform_owner());
