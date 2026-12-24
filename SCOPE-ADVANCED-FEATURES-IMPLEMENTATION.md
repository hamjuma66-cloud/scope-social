# SCOPE advanced features — implementation boundary and next integration work

This note preserves the requirements for the next backend pass. Do not mark either feature complete until it has been tested with two real accounts on separate networks/devices.

## 1. SCOPE Live Duel (separate from Live Broadcast)

Required experience:
- A dedicated Duel entry inside the Live section, separate from the existing solo Audio Live and Video Live broadcast controls.
- One member creates a duel and invites another member by username/member search or invitation link.
- The invited member accepts or declines.
- Both participants appear side-by-side on one stage; viewers watch the same session.
- The two participants may be in different countries (for example Kenya and Tanzania).
- Audience reactions, voting/score and session end state must update live.
- The host can end the duel; participants can leave; viewers can report the session.
- Camera/microphone permissions, reconnect handling, poor-network state, and mobile data usage must be handled.

Backend required before activation:
- A persistent duel/session record with host, guest, status, title, timestamps and winner/score fields.
- Participant-scoped invitation and signalling permissions.
- WebRTC offer/answer/ICE signalling through Supabase Realtime or a Cloudflare Durable Object.
- STUN plus a TURN relay for networks where peer-to-peer connectivity fails. TURN credentials must be short-lived and issued server-side.
- Server-side authorization so only the two accepted participants can publish media; viewers are receive-only.
- Live vote/reaction persistence and anti-spam/rate limits.

Do not simulate a live duel with a static two-column mock-up. It is only operational after two remote devices can connect, exchange audio/video, and recover from a dropped connection.

## 2. Owner AI Communications Studio

Required experience:
- Owner-only studio for drafting platform announcements, moderation notices, safety alerts, event invitations and member/community messages.
- AI can tailor tone, audience, language and length; preview and edit before sending.
- Autosend means scheduled/approved delivery, not an unreviewed AI agent sending arbitrary messages.
- Owner can preview the exact recipients/count, schedule, pause/cancel, and inspect delivery status.
- Audit log records who approved each message, the final content, audience, schedule and delivery outcome.

Secure architecture:
- Call an authenticated Cloudflare Worker/Pages Function from the owner UI.
- Store the AI provider key only as a Cloudflare secret; never in index.html, localStorage, GitHub, or browser JavaScript.
- Verify the caller's Supabase JWT and owner role on every request.
- Use an AI provider API to draft content; enforce message length, moderation and prompt-injection boundaries.
- Store drafts and approved schedules in Supabase with strict RLS.
- A scheduled Worker/cron sends only approved messages and records results; support idempotency, rate limits, unsubscribe/notification preferences and a global pause switch.
- Never allow the model to choose or expand recipients beyond the owner's explicit audience selection.

Required secrets and service setup:
- AI provider API key (Cloudflare secret).
- Supabase server-side credentials only if required by the Worker; service-role key must never be exposed to the browser.
- Cloudflare scheduled trigger and message-delivery provider/configuration if email/SMS/push delivery is needed.

## 3. Song and audio publishing

The composer already has an online preview search and the post creation path stores audio URL/title metadata when the posts schema supports it. Audio must not silently disappear if the database rejects those columns. Confirm the posts audio columns and storage policies during the planned Supabase migration review. Online previews are short licensed preview clips, not a blanket licence to redistribute full commercial songs.

## 4. Android packaging

Capacitor configuration, a build guide and a GitHub Actions debug-APK workflow are now in the repository. The workflow produces a test APK artifact; it does not create a Play-Store-signed release. Real-device permission, media, notification, login and navigation testing remains mandatory.
