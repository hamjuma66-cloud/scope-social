# SCOPE

SCOPE – Discover Beyond the Ordinary.

## Production hosting

- Application and API: Cloudflare Workers (`scope-social`).
- Static assets: Cloudflare Workers Assets, built with Vite.
- Authentication, database, and user media: Supabase.
- Source control and release validation: GitHub Actions.

The application does not use Netlify Functions, Netlify Identity, or Netlify Database. Build and deployment are managed through the Cloudflare Worker configuration in `wrangler.jsonc`.
