drop policy if exists scope_market_products_seller_delete on public.scope_market_products;
create policy scope_market_products_seller_delete
on public.scope_market_products for delete to authenticated
using (seller_id = (select auth.uid()));
