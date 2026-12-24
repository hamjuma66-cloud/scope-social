# SCOPE Android Firebase push setup

The Android app already contains the notification permission flow, notification channel, Firebase Messaging service, token registration, and message-notification deep links. Remote push delivery needs a Firebase project configuration before it can run on a device.

## 1. Register the Android app in Firebase

1. Open the Firebase console and create or select the SCOPE Firebase project.
2. Add an Android app with package name `com.scope.social`.
3. Download the generated `google-services.json`.
4. In GitHub, open this repository's **Settings → Secrets and variables → Actions**.
5. Create a repository secret named `GOOGLE_SERVICES_JSON`. Paste the complete contents of the downloaded JSON file as its value. Do not commit the file to the repository.

The Android build workflow reads this secret and creates `app/google-services.json` only during the build.

## 2. Configure server-side FCM delivery

1. In Firebase project settings, create a service account with permission to send Firebase Cloud Messaging messages.
2. Download its JSON key securely.
3. In Supabase **Edge Functions → Secrets**, add `FIREBASE_SERVICE_ACCOUNT_JSON` with the complete service-account JSON.
4. Ensure the service-account `project_id` matches the Firebase project used by the Android app.

Never put the service-account JSON, its private key, the Supabase service-role key, or the webhook secret in Android code, GitHub source files, or a public issue.

## 3. Existing SCOPE server path

The `scope-mobile-push` Edge Function is deployed and the database trigger on `scope_activity_notifications` is installed. The database Vault entry `scope_push_webhook_secret` is present. The function checks each member's push preferences and active device tokens before sending.

## 4. Device test

After adding the GitHub secret, run the **Build SCOPE Native Android APK** workflow, install the new APK, sign in, and allow notifications. The signed-in app registers its Firebase device token. Then send a test message or create a test activity notification for that account and verify delivery while the app is in the background.

A successful APK build alone does not prove push delivery: Firebase app configuration and the server-side service-account secret must both be configured, and the device must have registered an active token.
