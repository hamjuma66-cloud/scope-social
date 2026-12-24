# SCOPE Android APK build

This repository is a Vite web app. The Android package is prepared with Capacitor and bundles the Vite production output; it is not a remote-site shortcut.

## Local build (Android Studio required)

1. Install Node.js 20+ and Android Studio with Android SDK / platform tools.
2. From the repository root run:

```bash
npm ci
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

3. In Android Studio choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. The debug APK is normally created at:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

5. Test login, Supabase access, media upload/playback, camera/microphone permissions, push notifications, external links, and back navigation on a real Android device before distribution.

## Repeat builds after web changes

```bash
npm run build
npx cap sync android
```

Then rebuild from Android Studio.

## GitHub Actions

The workflow at `.github/workflows/android-apk.yml` builds a debug APK and uploads it as an Actions artifact. Open the repository's **Actions** tab, open the latest successful **Build SCOPE Android APK** run, and download the `scope-debug-apk` artifact.

## Release requirements

A debug APK is for testing only. Before publishing to Google Play, create and protect a release signing key, configure signing secrets in GitHub Actions, set a version code/name, test app permissions and privacy disclosures, and build a signed Android App Bundle (AAB). Never commit keystore files, passwords, Supabase service-role keys, or AI-provider secrets.

## Current limitation

This build workflow packages the current web app. It does not itself implement missing backend features or certify them. Camera/microphone and notification behavior must be tested on-device. The separate cross-country SCOPE Duel and secure owner AI/autosend integrations still need their server-side signalling / AI gateway and database setup before they can be described as operational.
