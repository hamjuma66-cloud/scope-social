# SCOPE

SCOPE – Discover Beyond the Ordinary.

## Production hosting

- Application and API: Cloudflare Workers (`scope-social`).
- Static assets: Cloudflare Workers Assets, built with Vite.
- Authentication, database, and user media: Supabase.
- Source control and release validation: GitHub Actions.

The application does not use Netlify Functions, Netlify Identity, or Netlify Database. Build and deployment are managed through the Cloudflare Worker configuration in `wrangler.jsonc`.

## Latest interface repair

- Unified authenticated navigation so every SCOPE destination becomes visible when selected.
- Reels and Live are separate top-level views; Community and People retain their own full-screen routes.
- Mobile header and page content use a non-overlapping layout frame.
- SCOPE AI Help remains in Chats; AI Creation Studio opens as its own destination.
- Light tap haptics are enabled by default and can be disabled in Settings & Privacy.
