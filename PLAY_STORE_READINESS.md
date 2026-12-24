# SCOPE — Google Play release readiness

Last reviewed: 24 December 2026

This is a release checklist, not a claim that SCOPE is already approved by Google Play. The actual Play Store content rating is assigned through the IARC questionnaire in Play Console; the in-app **14+** gate is SCOPE's own eligibility rule and is not the IARC rating.

## Implemented in this branch / backend

- [x] 14+ age-eligibility screen: new signups must affirm they are at least 14; existing members without an eligibility record must confirm before entering the app. No date of birth is stored. No date of birth is stored.
- [x] Current Terms acceptance: new accounts must accept Terms; existing accounts are prompted to accept the current terms version before entering the dashboard.
- [x] Public Terms page: `/terms.html`.
- [x] Public Privacy Policy page: `/privacy-policy.html`.
- [x] Public Child Safety Standards page: `/child-safety.html`, explicitly prohibiting CSAE and CSAM.
- [x] In-app Child Safety Concern feedback category routes privately to the Owner Centre.
- [x] Public support no longer exposes the founder's personal WhatsApp number; page messages open SCOPE AI.
- [x] In-app Terms and Privacy links to the public pages.
- [x] In-app account deletion entry point calls an authenticated deletion function.
- [x] Public account deletion resource: `/delete-account.html`.
- [x] Service-role-only deletion routine removes user-owned media and account-linked records; platform-owner accounts require ownership transfer first.
- [x] Persistent block list with database enforcement for direct messages, follows, comments, professional connections and Duo matching.
- [x] In-app reporting for content and profiles; three distinct reports can trigger temporary hiding and Owner Centre review.
- [x] AI-assisted moderation endpoint for text, images, sampled video frames and short audio samples; uncertain or unsafe content is held rather than published.
- [x] Solo Live waits for an initial audio/video safety scan before being announced.
- [x] Duo Live participants are scanned individually; the public duel state and audience voting wait until both participants pass safety checks.

## Must complete before Play Store submission

### Play Console and Android package

- [ ] Create the Android wrapper/build project (the repository currently contains the web/PWA app, not a completed Android release project).
- [ ] Produce a signed Android App Bundle (.aab), configure Play App Signing, version code/name, package ID and release signing.
- [ ] Target Android 16 / API level 36 or higher for new app submissions and updates as of 31 August 2026. Re-check Google's target API page immediately before upload.
- [ ] Test on multiple Android versions, screen sizes, network conditions and low-memory devices.
- [ ] Complete Play Console developer identity/account verification and app setup.
- [ ] Add store listing: app name, short and full descriptions, icon, feature graphic, phone/tablet screenshots, category, support contact and website.
- [ ] Complete the IARC content-rating questionnaire honestly. Declare social networking, public user-generated content, comments, direct messages, live audio/video, polls and moderation accurately. The questionnaire determines the regional rating; do not assume the in-app 14+ gate automatically determines the Play content rating.
- [ ] Declare the intended target audience accurately, including the 13–15 and 16–17 age groups because SCOPE admits members from age 14. Complete all applicable Google Play Families and child-safety requirements before submission; do not declare SCOPE adults-only.
- [ ] Complete the Ads declaration accurately if any advertising is enabled.
- [ ] Complete App access instructions and provide a dedicated reviewer test account. Do not provide the founder's private account or Owner Centre credentials.
- [ ] If the Play developer account is a personal account created after 13 November 2023, run a closed test with at least 12 testers opted in continuously for 14 days, collect meaningful feedback, fix issues and apply for production access.
- [ ] Complete the pre-launch report and resolve crashes, broken buttons, permission problems and policy warnings.

### Younger-member protections (14–17)

- [ ] Implement and test age-aware safeguards for members aged 14–17 before public release, including safe defaults for profile visibility, discoverability, direct messages, group/community access and live audio/video.
- [ ] Prevent adults from using unsolicited contact, search, recommendations, groups or live features to target younger members; provide effective reporting, blocking and escalation paths.
- [ ] Define which features are unavailable or limited for younger members and enforce those limits in both the interface and backend, not only by hiding buttons.
- [ ] Confirm the age-assurance approach is appropriate, privacy-preserving and compliant with applicable child-data and parental-consent laws. The current self-declaration gate is not identity or age verification.

### User-generated content and safety

- [ ] Test report actions on posts, comments, profiles, blogs and Solo/Duo Live from a normal member account.
- [ ] Test blocking from a member profile; verify blocked users cannot DM, follow, comment on the blocker's content or match in Duo.
- [ ] Test moderation with English, Kiswahili and other languages actually used by members. AI moderation is an aid, not a guarantee; keep human review and an abuse-response process.
- [ ] Confirm that held content is not visible through feed queries, public pages, profile views, direct links or cached/offline views.
- [ ] Add a clear moderator response-time target and a process for appeals and mistaken AI holds.
- [x] Publish explicit zero-tolerance CSAE/CSAM standards and an in-app child-safety reporting route.
- [ ] Designate a named child-safety/CSAM point of contact and a monitored contact method in Play Console. This requires the owner to supply or create a real support contact; do not invent an address.
- [ ] Define the operational CSAM response procedure, including urgent triage, lawful preservation/reporting, staff access controls and documented response ownership.
- [ ] Keep the prohibited-content policy visible and enforce it consistently.
- [ ] Do not allow incidental sexual content unless a default-on sensitive-content filter and the required age restrictions are implemented and tested. Current policy intent is to prohibit sexualized content rather than host it.
- [ ] Verify the Owner Centre queue is accessible only to authorized platform owners and that moderation actions are audited.

### Privacy, Data safety and account deletion

- [ ] Publish the final privacy policy URL in Play Console: `https://scope-social.hamjuma66.workers.dev/privacy-policy.html`.
- [ ] Publish the account-deletion URL in Play Console: `https://scope-social.hamjuma66.workers.dev/delete-account.html`.
- [ ] Test both URLs from a signed-out browser and from outside the app. The deletion page must remain accessible without installing the app.
- [ ] Add a monitored privacy/support contact address to the privacy page and store listing. This is still required before submission.
- [ ] Add the designated child-safety point-of-contact name and monitored contact details in Play Console; the public standards page currently directs users to the in-app support route but does not yet name a responsible individual or external contact address.
- [ ] Complete the Data safety form accurately for email/account identifiers, profile data, user content, messages, camera/microphone media, optional location, app interactions, technical/security logs and all third-party processing.
- [ ] Disclose Supabase and Cloudflare processing, including Cloudflare Workers AI moderation of submitted text, image frames and short audio samples.
- [ ] Verify retention/deletion behavior for every table, storage bucket, backup, log, analytics provider and third-party SDK. Update the privacy policy and Data safety form when integrations change.
- [ ] Confirm that the account deletion process removes all user-associated data, with only specifically justified legal/security retention documented. Test with a disposable non-owner account.
- [ ] Decide and document the platform-owner transfer process before any owner account deletion is attempted.

### Permissions and app access

- [ ] Request camera/microphone permissions only when a member starts a relevant media or live feature; show a clear in-app explanation first.
- [ ] Request photo/file access only when the member chooses to upload media.
- [ ] If location is enabled, explain why it is used and allow members to decline without breaking unrelated features.
- [ ] Ensure the reviewer can reach Solo Live, Duo Live, posts, comments, reports, blocking, professional connections, Owner Centre demo features and account deletion using the supplied test account.
- [ ] Ensure there are no test-only bypasses, hidden review behavior or misleading store-listing claims.

## Important policy references

- Google Play UGC policy: https://support.google.com/googleplay/android-developer/answer/9876937/
- Google Play User Data, Privacy Policy, Data safety and Account Deletion: https://support.google.com/googleplay/android-developer/answer/10144311
- Account deletion requirements: https://support.google.com/googleplay/android-developer/answer/13327111
- IARC content ratings: https://support.google.com/googleplay/android-developer/answer/9859655
- Target API requirements: https://support.google.com/googleplay/android-developer/answer/11926878
- New personal developer account testing requirements: https://support.google.com/googleplay/android-developer/answer/14151465

## Release status

**Not ready for production submission yet.** The policy foundations and supporting pages are in the project, but the Android App Bundle, live URL verification, deletion end-to-end test, privacy contact, Data safety form, IARC questionnaire, reviewer account and closed testing (if applicable) remain release gates.
