# SCOPE Native Android — Firebase push setup

The Android app now includes the Firebase Messaging client, a notification channel, Android 13+ notification permission handling, authenticated device-token registration, contextual camera/microphone/location permission declarations, and the `scope-mobile-push` Supabase Edge Function. Camera, microphone and location access must be requested only when a member opens the feature that needs them; they are not requested at app launch.

## 1. Register the Android app in Firebase

1. Create or select the SCOPE Firebase project.
2. Add an Android app with package name `com.scope.social`.
3. Download `google-services.json`.
4. Place it at `app/google-services.json` in this repository. Do not rename it.
5. Enable the Firebase Cloud Messaging API for the linked Google Cloud project.

The Gradle build automatically applies the Google Services plugin when this file exists. The file contains project identifiers, not a service-account private key.

## 2. Configure server-only secrets in Supabase

In Supabase Dashboard → Edge Functions → Secrets, add:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete JSON contents of a Firebase service-account key with permission to send FCM messages.
- `SCOPE_PUSH_WEBHOOK_SECRET`: a long, random secret string.

Do not commit any of these secret values.

## 3. Automatic notification dispatch

The database trigger and `pg_net` dispatch are already installed. Each new row in `public.scope_activity_notifications` is sent asynchronously to the deployed `scope-mobile-push` Edge Function. The webhook secret is stored in Supabase Vault and is checked by the function.

In Supabase Dashboard → Edge Functions → Secrets, add:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete JSON contents of a Firebase service-account key with permission to send FCM messages.
- `SCOPE_PUSH_WEBHOOK_SECRET`: the generated secret supplied separately in the project setup instructions.

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions as server-side environment variables. Do not put any of these values in Android, web JavaScript, or Git.

## 4. Test on a physical Android phone

1. Install a build made after `app/google-services.json` has been added.
2. Sign in to SCOPE.
3. Allow notifications when Android asks.
4. Confirm the phone token appears in `public.scope_mobile_push_tokens` for the signed-in user.
5. Create a test row through the normal SCOPE notification workflow and confirm that the phone receives it while SCOPE is in the background.

FCM requires Google Play services on the Android device. Users can later change notification permission and channel settings from Android Settings → Apps → SCOPE → Notifications.

## Security notes

- The mobile app uses only the Supabase publishable key.
- The Supabase service-role key and Firebase service-account private key belong only in Supabase Edge Function secrets.
- The push-token table has row-level security restricting each member to their own device tokens.
- The Edge Function has JWT verification disabled only because database webhooks are not user JWT sessions; every request is instead checked against the separate random webhook secret.
