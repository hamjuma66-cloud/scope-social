# SCOPE Recovery and Pending Work Register
Last checked: 24 December 2026 (EAT)

## Recovery finding — member content was not deleted
- Supabase still contains 35 rows in `public.posts`, 36 profiles, and 16 rows in `public.community_members`.
- 19 of the 35 posts link to MP4 files through `posts.image_url` (the current schema uses this field for legacy video posts); 27 MP4 objects remain in the `scope-media` Storage bucket.
- The current app's `renderReels()` reads MP4 URLs from `posts.image_url`. Reels therefore depend on the post rows being visible through RLS.
- All 35 posts were marked `visibility='followers_only'`. The platform owner had zero follow edges, so the previous SELECT policy returned zero member posts to the owner. This explains the empty owner feed and reels view; it was a visibility-policy problem, not evidence that the posts or videos were deleted.
- There are 35 non-owner profiles. The profiles SELECT policy allows public/member-visible profiles while excluding the private platform-owner identity. The member directory code loads these profiles.
- No active rows were found in `scope_live_sessions`; this does not affect saved posts or uploaded video files.
- `scope_creator_media_assets` currently has no rows; the legacy Reel uploads are linked from `posts` and Storage instead.

## Recovery change already applied
- Supabase migration `scope_owner_admin_read_all_posts` / version `20261224094459` was applied successfully.
- It adds a SELECT policy on `public.posts` for `public.scope_is_owner()` only. It lets the authenticated platform owner review member posts without changing member-to-member privacy, follower visibility, or the owner's hidden profile.
- The same SQL is saved as `db/020_scope_owner_admin_read_all_posts.sql` on this branch.
- Next verification: owner signs out/in or refreshes the live app; check Home Feed, Reels, and Members. If Feed and Reels return but Members do not, inspect the browser console and the `profiles` PostgREST request; do not alter member data.

## GitHub and deployment state
- Repository: `hamjuma66-cloud/scope-social`.
- GitHub default branch: `main`, at `0a1017cf21c32ad15a1387ce2ea0ad58e56d07ab` at last check.
- Working branch: `scope/dec24-duo-owner-safety-ai`, 75 commits ahead of `main`, zero commits behind at last compare. It has not been merged into `main`; do not assume its frontend changes are live.
- Latest inspected Worker deployment: `scope-social`, deployment `77f01019-f1c2-4779-be53-738442399fa2`, 100% traffic on version `b6aec5ac-54a6-4cf6-8b05-1ee7cfb07aed`, created 24 Dec 2026 08:26 UTC. Do not deploy another build until smoke tests pass.
- Keep root `index.html` as the authoritative production application. Do not replace or delete it. Preserve recoverable backups and all existing features.
- Work incrementally: finish and verify one module before starting the next. Do not run multiple destructive edits or migrations together.

## Implemented in the working branch / database — requires end-to-end QA before release
- Duo Live country and profession matching, queue changes, participant reports ending a duel, and optional audience polls restricted to activities that need a vote; AI poll drafting was added.
- AI moderation review queue and content safety / user blocking migrations.
- Owner identity isolation, public SCOPE official page, owner-only page posting constraints, public page visibility, child-safety feedback category and public child-safety standards.
- 18+ adult eligibility and current terms acceptance controls; secure account deletion function and Play Store readiness checklist.
- Video Hub metadata fields (origin, format, genre, country, language, destination and duration).
- SCOPE Support route to SCOPE AI and private reviews/suggestions/requests/child-safety feedback.
- The last UI edits and SQL migrations are committed to this feature branch; the frontend has not been merged/deployed as a release.

## Still pending — do not mark complete until implemented and tested
1. **Restore and verify the visible content**: Home Feed, 19 legacy MP4-linked posts in Reels, and the 35-member directory on the owner session. Check member sessions too; preserve followers-only visibility for ordinary users.
2. **AI Video Creation Studio**: not found in the current feature-branch HTML as a complete video-generation workflow. Design/build the section, connect it to a real supported generation provider or Cloudflare AI capability (do not pretend image/video generation is available if no video model is bound), add job status/progress, preview, editing/export, consent and safety checks, storage, and publishing to the selected destination.
3. **Video / Reels repair**: normalize legacy MP4 records so the canonical video URL is stored consistently; support legacy `image_url` plus `video_url`, and classify `post_type` correctly without losing the existing 19 linked videos. Test upload, playback, autoplay, filters, captions, comments, reactions, reporting, moderation, and publishing.
4. **Duo Live QA**: solo vs Duo separation; country of participant and preferred match country; student/profession/Other; task selection (small tasks, Q&A, debate, poll and additional activities); safe matching; live moderation; optional viewer poll only for eligible challenge/judgement tasks; poll voting; reports and automatic end/review behavior.
5. **Professional connections**: request/accept/decline, connection state, professional-only posts/feed, discovery and job/opportunity workflows. Test against private owner profile.
6. **Official SCOPE page**: owner-centre posting, pinning, feed announcements, reactions/comments/follows, page profile visibility, and page-message-to-SCOPE-AI routing. Verify no public route exposes the owner's personal profile or Owner Centre.
7. **Moderation and abuse controls**: scan posts, images, videos and live content; block insults/harassment in Owner Centre AI; report thresholds and temporary hide/review for posts, lives, blogs and profiles; appeal/review and human override. Validate false positives and urgent safety handling.
8. **Finish Play Store readiness**: privacy/terms/child-safety public pages, age gate, user-generated-content reporting/blocking, account deletion, Data Safety declaration, content rating, store listing, a real monitored support contact and named child-safety contact, and all required Play Console declarations. Do not claim Play Store approval.
9. **PWA and notifications**: verify whether `sw.js` and manifest are actually in the release branch; implement/test offline shell and push subscription/delivery end-to-end. A service worker alone does not send push notifications.
10. **Full regression / release**: test registration, login, logout, refresh restoration, navigation, all feed types, comments/replies/reactions, messaging, communities, organizations, opportunities, Creator Studio (optional creator mode at 500 genuine followers; monetization eligibility at 5,000), owner controls, AI, mobile layout, accessibility, RLS and security. Then review branch diff, run build/lint/browser tests, create PR, inspect deployment preview, and only then merge/deploy.

## Safety constraints for all future edits
- Never delete posts, profiles, videos, Storage objects, member records, or owner audit records to fix a display problem.
- The owner personal profile remains inaccessible to other members and must not appear in follower/following lists, reactions, comments, or public profile search. Public platform communication uses the official SCOPE page, whose message action opens SCOPE AI.
- Keep individual login only; organizations are created and managed inside an authenticated individual account.
- Keep all existing features and requirements; no stripped-down replacement app.
