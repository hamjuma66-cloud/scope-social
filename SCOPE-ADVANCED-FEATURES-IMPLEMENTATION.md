# SCOPE advanced features — current implementation and remaining verification

This document is the source of truth for the advanced-feature work. Do not describe any feature as production-complete until its required multi-account/device tests pass. Preserve the existing root `index.html` as the production app source.

## 1. SCOPE Live Duel — separate from normal Live Broadcast

### Implemented in the current release
- A dedicated Live Duel panel in the Live section, separate from solo Audio Live and Video Live.
- Country selection, username invitation, accept/decline flow and persistent duel records.
- Two participant video elements in a side-by-side stage.
- Authenticated WebRTC offer/answer/ICE signalling stored in Supabase.
- Persistent duel comments, reactions and votes.
- Duel invitation, participant, signal and event tables with RLS.
- Supabase Realtime publication for the three duel tables.
- Duplicate join guard and a fetch for queued signalling records to reduce missed-offer/ICE races.
- A duel comment viewer for live sessions.
- Short-lived Cloudflare TURN credential endpoint is present in the Worker; the browser requests credentials and falls back to Cloudflare STUN if TURN credentials are not configured.

### Supabase objects
- `scope_live_duels`
- `scope_live_duel_signals`
- `scope_live_duel_events`

RLS is enabled on all three. Signals are restricted to the two participants. Duel events are readable for a live duel or by its participants. The tables are included in `supabase_realtime`.

### Still required before calling Duel production-ready
- Configure `TURN_KEY_ID` and `TURN_KEY_API_TOKEN` as Cloudflare Worker secrets for `scope-social`. These are not currently bound. Never put them in HTML, GitHub or chat.
- Test two signed-in accounts on separate phones/networks, including Kenya–Tanzania.
- Verify offer/answer/ICE exchange, camera/microphone permission denial, reconnect, mobile data and cleanup after a participant leaves.
- Add a Cloudflare Realtime SFU (or equivalent managed media relay) if the product must support a shared audience video feed. Current Duel viewer mode displays persisted comments/reactions/votes; it is not yet an SFU audience-video implementation.
- Add server-enforced vote rules, anti-spam/rate limits, participant timeout/heartbeat and host/guest winner logic. Current vote events are persisted but not yet tallied into a trusted score.
- Confirm host end, guest leave and viewer leave have separate semantics. The current stage-end control is a simple session end for participants.

Normal Live Broadcast remains a separate feature and was not replaced.

## 2. Comments and threaded replies

### Implemented
- Feed loading selects `parent_id` from `post_comments`.
- Comments render as top-level entries with nested replies.
- Reply action stores the selected parent ID on insert.
- Comment panel has an explicit View comments / Comment action.
- Existing long-press reaction picker, report and delete controls are retained.
- The existing comments table has a nullable `parent_id` column and public authenticated read policy.

### Still required
- Test with real posts containing multiple comments and replies on two accounts.
- Confirm author profile lookup, audio comment playback, reaction counts and deletion refresh correctly on Android browsers.
- Add pagination/virtualization for posts with large comment threads.

## 3. Chat colour themes

### Implemented
- Ocean, violet, rose, forest and amber themes now have actual CSS for both sent and received message bubbles.
- Selected theme is applied to the page and restored from local device preferences on reload.

### Limitation / next improvement
- Theme preference is currently device-local (localStorage), not synced across the member's devices or separately stored per conversation.
- Test every theme against real message bubbles, including text, attachments, voice notes, reply previews and dark-mode contrast.

## 4. SCOPE AI and Owner AI Communications

### Implemented
- Cloudflare Worker `scope-social` has a Workers AI binding named `AI`.
- Authenticated `POST /api/ai/assistant` uses Workers AI for the SCOPE AI Help conversation.
- Authenticated `POST /api/owner/ai-draft` verifies the Supabase user JWT and calls `scope_is_owner` before generating an announcement draft.
- Owner Centre has an AI drafting control. It fills the announcement editor only; the owner must review and edit before sending.
- AI provider keys are not placed in the browser. Workers AI is accessed through the Cloudflare binding.

### Scheduled owner announcements
- Owner Centre supports a title, message, schedule time, schedule listing and cancellation of pending announcements.
- Supabase `scope_announcements` stores drafts/scheduled/sending/sent/failed/cancelled states.
- Supabase Cron runs `private.scope_process_due_announcements()` every minute.
- Due announcements for the explicitly selected `all` audience are sent as in-app notifications.
- Delivery rows are recorded in `scope_announcement_deliveries`; announcement counts/status are updated.
- Cron job name: `scope-send-scheduled-announcements`.

### Still required
- Test AI responses and owner authorization while signed in as the real owner; verify non-owner receives 403.
- Test scheduling, delivery, cancellation, retry/failure and delivery audit rows with controlled test accounts.
- Add recipient-count preview and selected audience controls before enabling any non-`all` audience.
- Add a global pause switch, rate limits, idempotency key/unique delivery constraint and a formal approval/audit record for final content.
- Email, push and external messaging delivery are not configured; scheduled delivery currently means in-app notifications only.
- Do not allow the model to choose recipients or autonomously send messages.

## 5. Worker security and endpoints
- `GET /api/health` is public and reports Worker/AI binding status.
- `GET /api/me` requires a valid Supabase access token.
- `POST /api/turn-credentials` requires a valid Supabase access token and configured Cloudflare TURN secrets.
- `POST /api/ai/assistant` requires a valid Supabase access token.
- `POST /api/owner/ai-draft` requires a valid Supabase access token and owner role.
- Worker secret names required for TURN: `TURN_KEY_ID`, `TURN_KEY_API_TOKEN`.
- Never expose Supabase service-role keys, Cloudflare API tokens, TURN key secrets or AI provider keys to browser code.

## 6. Validation completed in this pass
- Embedded JavaScript syntax checks passed after the index changes.
- Supabase confirms all three Duel tables exist with RLS enabled and their policies are present.
- Supabase confirms `post_comments.parent_id` exists and authenticated users can read comments.
- Supabase confirms the scheduled-announcement Cron job is active.
- Cloudflare confirms the `scope-social` Worker has an `AI` binding.
- Live `/api/health` browser check returned `status: ok` and `ai: true`.
- Unauthenticated `/api/me` check returned `Authentication required.`.
- Public landing page was opened in a browser: login UI and branding rendered without visible errors.

These checks do not replace signed-in, two-account, two-device testing.

## 7. Android packaging
Capacitor configuration, build guide and GitHub Actions debug-APK workflow remain in the repository. The workflow is a test APK pipeline, not a Play Store-signed release. Real-device permission, media, notification, login and navigation testing remains mandatory.
