# scope-social
SCOPE – Discover, Connect, Create and Grow.

## Owner Control Centre setup

Apply all migrations in `supabase/migrations/` to the Supabase project before
using the related features. `20261223114500_owner_control_centre.sql` adds the
owner controls, welcome automation, report review, and founder-profile privacy
controls. The owner console is shown only when the signed-in account passes the
existing `is_scope_owner()` Supabase check. `20261223120000_call_history.sql` adds participant-protected call history for
the Messages section. `20261223121000_post_templates_and_audio.sql` adds
persistent post-style and audio metadata used by the Feed composer.
`20261223122000_message_bubble_themes.sql` enables saved bubble colour
preferences across a member's devices. `20261223123000_community_chat_delivery.sql`
protects chat reads/writes by community membership and enables realtime message
delivery.

Scheduled announcements are dispatched by the Cloudflare Worker once per
minute. Configure the Supabase service-role key as a Worker secret (never as a
plain Wrangler variable or client-side value), then deploy:

```sh
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler deploy
```

The owner migration assigns the first verified owner to the founder-profile
privacy setting and hides that profile by default. Other members are filtered
by a restrictive profile RLS policy; the signed-in owner can still view their
own profile. Welcome notifications are created on new Supabase Auth signups
when the automation is enabled. These changes are not active in production
until the migrations are applied and the Worker secret is configured and
deployed.
