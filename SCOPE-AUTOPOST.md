# SCOPE autonomous opportunity autopost

This module runs inside the active SCOPE Supabase project. It does not use TinyFish or ChatGPT at runtime.

- Discovery source: official United Nations Careers RSS feed.
- Scheduler: Supabase pg_cron + pg_net.
- Processing: Supabase Edge Function with service-role credentials available only inside the function runtime.
- Publishing target: the existing public.opportunities table used by the current Opportunities page.
- Existing opportunity rows are preserved; source metadata columns are additive.
- New items are deduplicated by external_reference.
- Auto-publish is gated by a source-level auto_publish flag and requires a future deadline, a mapped location/country, a non-empty title/organization, and a direct HTTPS listing link on the approved source host.
- Uncertain items remain in scope_autopost_discoveries for Founder review.
- The initial source is seeded with auto_publish=false so the first run can be inspected before public posting is enabled.
- The trigger token is generated randomly at migration time, stored in Supabase Vault, and only its SHA-256 hash is kept in a private schema table.
