-- SCOPE Market Centre access and saved-listing support
create policy scope_market_products_seller_read
on public.scope_market_products for select to authenticated
using (seller_id = (select auth.uid()));

create policy scope_market_comments_seller_read
on public.scope_market_product_comments for select to authenticated
using (
  exists (
    select 1 from public.scope_market_products p
    where p.id = scope_market_product_comments.product_id
      and p.seller_id = (select auth.uid())
  )
);

drop policy if exists scope_market_comments_active_product_insert on public.scope_market_product_comments;
create policy scope_market_comments_active_product_insert
on public.scope_market_product_comments as restrictive for insert to authenticated
with check (
  exists (
    select 1 from public.scope_market_products p
    where p.id = scope_market_product_comments.product_id
      and p.listing_status = 'active'
  )
);

drop policy if exists scope_market_interactions_active_product_insert on public.scope_market_product_interactions;
create policy scope_market_interactions_active_product_insert
on public.scope_market_product_interactions as restrictive for insert to authenticated
with check (
  exists (
    select 1 from public.scope_market_products p
    where p.id = scope_market_product_interactions.product_id
      and p.listing_status = 'active'
  )
);

create unique index if not exists scope_market_saved_once
on public.scope_market_product_interactions (user_id, product_id)
where interaction_type = 'save';

drop policy if exists scope_market_interactions_owner_delete on public.scope_market_product_interactions;
create policy scope_market_interactions_owner_delete
on public.scope_market_product_interactions for delete to authenticated
using (user_id = (select auth.uid()));

