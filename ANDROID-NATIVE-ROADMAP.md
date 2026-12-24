# SCOPE Native Android — implementation roadmap

SCOPE Native is a separate Kotlin + Jetpack Compose Android client. The existing web application remains the production web client and must not be replaced or deleted.

## Existing infrastructure to preserve
- Supabase Auth and the existing PostgreSQL schema/RLS policies.
- Existing Supabase Storage buckets and Edge Functions, after compatibility review.
- Existing Cloudflare deployment and web application.
- Existing member and organization data; organization access remains inside an authenticated individual account.

## Product requirements to carry forward
- Individual-only sign-in; organizations are created and managed inside an authenticated individual account.
- Feed with user-controlled interests and content filters.
- Opportunities, education, research, entertainment, art, poetry, stories and video.
- Member profiles, organization profiles, verification and privacy.
- Search, discovery and locality-aware discovery with explicit location permission.
- Communities, group discussions, posts, comments, threaded replies and reactions.
- Direct messages, notifications and media sharing.
- SCOPE RACE, referrals and Founding Wall.
- Live experiences, retaining the separately specified Live modes.
- Optional Creator Mode activation at 500 genuine followers; monetization eligibility remains at 5,000 genuine followers.
- Founder Centre, reporting, moderation, account settings and safety controls.
- Preserve established navigation restoration and full-screen page replacement behavior.

## Engineering principles
- Do not remove or silently rewrite the existing web app or existing APK workflow.
- Do not create a second user database or duplicate account system.
- Never ship Supabase service-role credentials in the app. Use only the public anon/publishable key with RLS; privileged operations belong on trusted server-side services.
- Request sensitive Android permissions only when the relevant feature is used.
- Use secure session storage, robust error/loading/empty states, pagination, accessibility and offline-aware behavior.
- Verify every feature against the live schema and policies before marking it complete.

## Current status
- Separate native Android project scaffold created in `app/`.
- Jetpack Compose app shell and bottom navigation created.
- Separate cloud debug-APK workflow added.
- Supabase authentication and feature modules are not yet integrated.
