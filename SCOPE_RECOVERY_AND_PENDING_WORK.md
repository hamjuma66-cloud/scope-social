# SCOPE Recovery, Release and Pending Work Register
Last checked: 24 December 2026 (EAT)

## Production release — deployed
- Public application: https://scope-social.hamjuma66.workers.dev
- GitHub PR #5 was merged into `main`; merge commit: `90dcf2ea4827496efefdf0896e7c560c850ea858`.
- Cloudflare Worker `scope-social` is serving version 166 (`97eb85ce-c1e5-48bd-bbb1-6fda53ba5aa6)) at 100% traffic.
- Active deployment: `dec14bba-5f8e-42cb-bc80-46ff29ead419`, created 24 Dec 2026 10:52:22 UTC. This Wrangler deployment followed the manual version 165 upload and is the current active release.
- Version 166 retains the `AI`, `ASSETS`, and `SUPABASE_URL` bindings plus existing secret bindings (`SUPABASE_ANON_KEY`, TURN credentials). The static asset binding is enabled.
- The deployed Worker source was inspected and contains the Seedance video route, FLUX image route, MiniMax music route, multimodal Llama vision route, Whisper audio transcription route, and moderation scan route.
- Root `index.html` remains the authoritative production application. It was not replaced or deleted. The release includes public Terms, Privacy, account deletion and Child Safety Standards pages.

## Content recovery — records preserved and visibility corrected
- Supabase contains 35 posts, 36 profiles, 16 community-member rows, 19 posts linked to MP4 videos, and 27 MP4 objects in the `scope-media` bucket.
- The 35 posts were marked `followers_only`. The platform owner had zero follow edges, so the previous posts SELECT policy returned no member posts to the owner. The content was not deleted; this was an RLS visibility issue.
- Migration `scope_owner_admin_read_all_posts` (version `20261224094459`) adds owner-only SELECT access using `public.scope_is_owner()`. Ordinary member visibility remains governed by existing privacy/follower policies.
- RLS simulation: owner sees 35 posts; an ordinary member sees 33 posts and 35 profiles, and cannot see the owner profile. The owner has zero follower/following edges.
- The current Reels renderer reads legacy MP4 URLs from `posts.image_url`; those 19 video-linked post records and their Storage objects remain intact.
- Owner comment insertion as the official SCOPE page passed a rollback-only authenticated RLS test. The founder-announcement RPC passed a rollback-only authenticated test and returned 36 recipients. These tests did not leave test comments or notifications behind.
- After deployment, an authenticated user-side refresh and visual check is still required for Feed, Reels, Members, comments and announcements.

## Owner privacy and activity cleanup
- The owner profile row is retained for authentication and administration, but `is_temporarily_hidden=true`, `profile_visibility='private'`, `show_email=false`, and `show_activity=false`.
- Ordinary-member RLS simulation confirmed the owner profile is not visible in the directory. The owner has zero follow edges, posts, comments, reactions, outgoing direct messages, community messages, or owner-authored notifications.
- No owner rows were found in trade requests, advertising proposals/requests, join requests, community posts, status updates, community discussions or discussion replies.
- One empty legacy `scope_communities` record with no posts was deleted. The separate `Scope Ambassadors` community was preserved because it has five members; deleting it would disrupt those members. The owner's private profile remains hidden.

## Implemented and included in the deployed release
- **AI Creation Studio:** FLUX image generation, Seedance 1.5 Pro short-video generation, and MiniMax Music 2.6 song generation; generated media is saved to SCOPE storage when provider output and storage upload succeed. The interface warns that model usage may consume Cloudflare AI credits.
- **Multimodal AI assistant:** text and image input, audio upload/transcription, and tap-to-read responses using device/browser speech synthesis.
- **AI safety:** prompt checks for generated media, moderation scan route, image/audio-aware moderation support, and clearer distinction between blocked content and content held for review.
- **Feed and music composer:** selectable colored text-post templates; simplified online-song search with no redundant visible “no song selected” placeholder; separate phone-audio upload.
- **Duo Live:** separate Solo and Duo entry modes; country/profession/student matching; activity choices including small tasks, Q&A and debate; optional viewer polls for eligible vote-based activities; reporting and review controls. Live calls still need a real two-device end-to-end test.
- **Professional connections:** request/accept/decline and professional discovery/workflow hooks.
- **SCOPE Official Page:** public page separated from the founder's private profile; Owner Centre publishing, pinning and feed announcements; page messages route to SCOPE AI.
- **Creator Studio:** drafts, publishing/scheduling, series and episodes, challenges, collaborations, media library and payout-request workflows. Creator mode remains optional at 500 genuine followers; monetization eligibility remains 5,000 genuine followers.
- **Organization workspace:** organization profiles, departments, staff/member roles and permissions, QR codes for organization/department/role/member/project, project members, status and progress percentage.
- **Moderation and reports:** content scanning for posts, comments, blogs, lives and profiles; three-report review threshold and temporary hide/review controls.
- **Age and child safety:** 18+ eligibility gate, Terms acceptance, public Child Safety Standards with zero-tolerance CSAE/CSAM policy and an in-app child-safety report category; account-deletion function and public page.

## Remaining work — do not claim complete until tested
1. **Authenticated production smoke test:** refresh while signed in; confirm Feed, Reels and Members; create a harmless comment; send a SCOPE announcement; check the official page, pinning, follow and message-to-AI route.
2. **AI runtime test:** create one image, one five-second video and one song; test image/audio questions and spoken replies. Verify generated files are stored and playable. Confirm Cloudflare AI billing/usage before repeated generation.
3. **Duo Live:** test two real accounts/devices, queue matching, country filters, student/profession/Other, each task, viewer poll eligibility/voting, reports, and safe call termination. Verify TURN service connectivity.
4. **Creator Studio:** test drafts, scheduling, publishing, series/episodes, challenges, collaboration responses and media library with eligible test accounts. Confirm the 500/5,000 genuine-follower gates.
5. **Organization workspace:** create a test organization; add department, custom role and member; generate and scan QR codes; create a project, assign members and update progress; verify permissions from a non-owner member.
6. **Moderation QA:** test benign content, respectful criticism, direct insults, harassment, prohibited imagery/audio, three-report thresholds, false positives, appeals and human review. Check Edge Function logs after real attempts.
7. **PWA and notifications:** verify offline shell, manifest, push subscription and actual push delivery end-to-end. A service worker alone does not send push notifications.
8. **Google Play submission:** still requires a monitored support contact, named child-safety contact, Data Safety declaration, target/content rating, store listing, account-deletion URL verification and all Play Console declarations. SCOPE is not yet approved by Google Play.
9. **Full regression:** registration, login/logout, refresh restoration, navigation, all feeds, comments/replies/reactions, messaging, communities, organizations, opportunities, creator gates, Owner Centre isolation, AI, mobile layout, accessibility and RLS.

## Safety and continuity constraints
- Never delete member posts, profiles, videos, Storage objects, community membership, or owner audit records to fix a display problem.
- Keep the owner's personal profile inaccessible to other members and absent from public follower/following lists, reactions, comments and profile search. Public platform communication uses the official SCOPE page, whose message action opens SCOPE AI.
- Keep individual login only; organizations are created and managed inside an authenticated individual account.
- Preserve every existing feature and requirement; do not replace the platform with a stripped-down prototype.
- Work incrementally: finish and verify one module before starting the next.
