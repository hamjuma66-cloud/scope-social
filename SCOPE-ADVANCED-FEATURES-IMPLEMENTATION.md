# SCOPE advanced features — implementation and verification status

Root `index.html` remains the authoritative production application source. Preserve it and every existing feature. This document distinguishes implemented code from live-device verification.

## 1. Live Duel and matchmaking

Implemented:
- Dedicated SCOPE Live Duel, separate from normal Live Broadcast.
- Country preference and username invitations, accept/decline.
- Automatic country-preference matchmaking queue with join, status polling, leave-queue actions and queue restoration after page refresh.
- Server-side Supabase queue RPCs: `scope_join_live_duel_queue`, `scope_get_live_duel_queue_status`, `scope_leave_live_duel_queue`.
- Persistent duel records, authenticated offer/answer/ICE signalling, queued-signal recovery and duplicate-signal protection.
- Side-by-side participant video stage, persisted comments, reactions and votes.
- Cloudflare TURN credentials are now configured as Worker secrets. The browser obtains short-lived credentials for calls, Live Broadcast and Live Duel; STUN-only fallback remains if credentials cannot be obtained.

Supabase objects include `scope_live_duels`, `scope_live_duel_signals`, `scope_live_duel_events`, and `scope_live_duel_queue`, with RLS and the queue RPC permissions configured.

Still required:
- Test Kenya–Tanzania and other country pairings using two real signed-in accounts on separate phones and networks.
- Test camera/microphone permissions, ICE exchange, reconnect, mobile data and cleanup.
- Viewer mode currently provides persisted Duel comments/reactions/votes, not a shared audience video SFU. Add an SFU only if audience video is required.
- Votes are persisted but need server-enforced anti-spam, trusted tally/scoring, participant heartbeat and winner rules before competitive results are treated as authoritative.

## 2. Calls and Live Broadcast

Implemented:
- Outgoing ringback and incoming ringtone.
- Direct voice/video calls use WebRTC and now await short-lived Cloudflare TURN configuration on both caller and recipient.
- Live Broadcast remains separate from Live Duel; video and audio-only broadcast use WebRTC host/viewer peer connections and Cloudflare TURN.
- Audio-only Live viewer playback is routed to the dedicated audio element.
- Audio messages in DMs, post comments and community chat use the SCOPE media bucket. Community voice messages have compact bubble styling.

Limitations:
- Direct one-to-one calls and single-host Live Broadcast require two-device tests before being called verified.
- Community call UI exists, but true multi-participant mesh/group calling is not yet a complete, tested group-call implementation.
- Large-scale broadcast needs an SFU/media relay rather than one peer connection per viewer.

## 3. Comments, discussion and community chat

Implemented:
- Feed comments render in bubbles with nested replies and a View comments action.
- Comment reaction controls are hidden until a press-and-hold; report, edit (own text comments) and delete controls are available.
- Post reaction picker opens on a press-and-hold of the star and includes all reaction choices, including star. A normal tap applies the default star.
- Community chat uses the actual database sender fields (`sender_id`, `message`) and renders messages in bubbles.
- Community chat supports voice recording/upload, compact voice-message bubbles, swipe-left reply and press-and-hold reactions.
- Community discussions and their replies render as bubbles, are stored in Supabase, and support persistent hold reactions, swipe-left reply, edit/delete and voice replies.
- Community chat message reactions are stored in Supabase and refreshed in real time.
- Community messages, discussion posts/replies/reactions and invitations refresh through Supabase Realtime.
- Community invitations use the app's `community_invites` table with RLS and member/admin invitation checks.

Still required:
- Test comments, threaded replies, audio playback, reactions and community invitations with two accounts.
- Test database-backed discussions, reactions and voice replies with two accounts to confirm the full realtime experience.
- Add pagination/virtualization for large threads.

## 4. Direct messages and chat options

Implemented:
- Hold a message to reveal reactions and a top-right three-dot options control for reply, edit and delete (where permitted).
- Hold a conversation to reveal tap options for mute/unmute, mark as seen and delete chat.
- Message edits are restricted to the sender; recipient delivery/read-status updates are separately protected by a database trigger and participant RLS.
- Voice messages use compact bubble styling.
- Ocean, violet, rose, forest and amber themes apply to sent and received bubbles and are applied on login from local device preferences.

Limitations:
- Chat theme preference is device-local, not synced between a member's devices or stored separately per conversation.
- Test editing, deletion, read receipts, mute and every theme with real conversations on Android.

## 5. Post More menu and navigation

Implemented:
- Right-aligned, scrollable post More menu with private insights, edit, report, not interested/remove from feed, block, save/unsave, share/copy link and delete where permitted.
- Selected main section is restored after refresh.
- Home/Reels/Live top-shortcut selection is saved and restored.
- Browser back/forward navigation tracks the main SCOPE sections.

Still required:
- Test browser back/forward, refresh, top shortcuts and detail navigation on Android.
- Audit every profile/detail surface to ensure it replaces the prior surface rather than stacking a floating overlay.

## 6. SCOPE AI and Owner AI announcements

Implemented:
- Cloudflare Worker has Workers AI binding `AI`.
- Authenticated `POST /api/ai/assistant` provides SCOPE AI.
- Authenticated `POST /api/owner/ai-draft` verifies the Supabase JWT and owner role before generating a draft.
- Owner Centre refreshes the Supabase session and retries the AI draft request once after HTTP 401.
- Worker `SUPABASE_ANON_KEY` binding has been aligned with the app's Supabase publishable key.
- Owner announcement scheduling, listing and cancellation.
- Supabase Cron job `scope-send-scheduled-announcements` processes due announcements into in-app notifications with delivery audit rows.
- AI drafts are not sent automatically; the owner reviews and approves the final message.

Still required:
- Test AI drafting as the actual owner and confirm a non-owner gets 403.
- Test scheduled delivery, cancellation and audit rows with controlled accounts.
- Add recipient preview, pause switch, idempotency protection and rate limits.
- Scheduled announcements currently deliver in-app notifications only; email and push delivery are not configured.

## 7. Database and security changes

- `community_messages` includes `audio_url` and `edited_at`.
- `direct_messages` includes `edited_at`; participant read/delivery updates and sender-only content edits are protected.
- `post_comments` includes `edited_at`.
- `community_invites` exists with RLS for member invitations and invitee responses.
- `scope_saved_posts` is used by the post Save/Unsave action.
- Duel queue tables/RPCs are deployed.
- TURN key ID and API token are stored only as Cloudflare Worker secrets; do not place them in HTML, GitHub or chat.

## 8. Validation status

- Embedded JavaScript syntax checks passed after each recent HTML commit.
- Supabase schema and RLS were inspected for community messages, direct messages, invitations, saved posts and Duel queue.
- Cloudflare Worker health endpoint returned HTTP 200, AI enabled and `turnConfigured: true`.
- Health diagnostics confirmed the deployed asset includes the Duel panel, comments and Owner AI draft UI.
- Public landing/health pages loaded in browser checks.

These checks do not replace authenticated multi-account/device testing. Do not claim calls, Live, matchmaking, AI owner authorization or messaging fully production-verified until those tests pass.

## 9. Android packaging

Capacitor configuration, build guide and GitHub Actions debug-APK workflow remain. The debug APK is for testing, not a Play Store-signed release. Test permissions, camera/microphone, calls, notifications, login, media playback and navigation on a real Android device.
