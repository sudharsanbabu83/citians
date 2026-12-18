# Citians Focus Blocker — Android test handoff

Focus now means selected-app blocking. The timer/Pomodoro/analytics dashboard has been removed from the live flow. Tools, AlgoMaster, the profile’s existing Focus Blocker button, and both /focus and /focus-blocker routes open the same screen and native service.

## User flow

1. Choose apps from the phone’s actual installed launcher apps. Preinstalled entertainment apps such as YouTube are eligible; essential Settings, calls, launchers, keyboards, enabled accessibility services and common authenticators are excluded.
2. Choose Start now, a one-time date/time, or weekdays with a local start time. Set a duration from 1 minute to 24 hours. A 2-minute test preset is provided.
3. Read the disclosure and manually enable **Citians Focus Blocker** in Android Accessibility. Future schedules additionally require **Alarms & reminders** on Android 12+.
4. Save. The native phone service owns the block and its end, including while the JS screen is closed or the phone is offline. There is no requirement to keep a countdown screen open.
5. Open a selected app from the dashboard’s test button or the launcher. A full-screen Citians cover appears with the app icon, chosen intention and release time. Home and Citians remain reachable. A confirmed emergency release skips all current occurrences; future weekly occurrences still run.

Unsupported web/Expo Go/iOS/old-APK builds explain what is unavailable and never display a fake active block. No iOS app-blocking entitlement is claimed.

## Build an installable APK

From the repository root:

    npm run build:mobile:focus

This validates local Firebase configuration, runs Android prebuild with Focus enabled, and starts an EAS **focus-preview** APK build from apps/mobile. That profile extends the existing preview Firebase settings and uses live Firebase, not a laptop emulator IP. It enables these three build gates:

    EXPO_PUBLIC_CITIANS_FOCUS=true
    EXPO_PUBLIC_FOCUS_BLOCKING=true
    CITIANS_FOCUS_NATIVE=true

The EAS post-install hook rebuilds the shared workspace and regenerates Android integration. This is needed because this repo archives android/: uploading an older generated folder must not silently ship the retired FocusBlocker service. The plugin is idempotent and removes the old service and package registration.

The ordinary preview/production profiles are unchanged. Use the Focus build command above to test this feature. No cloud build or production deploy is implied by changing the profile.

For local development with Android Studio, set the three flags in PowerShell, run `npx expo prebuild --platform android --no-install` from apps/mobile, then `npx expo run:android --device`. Expo Go is insufficient.

## Native behavior

- `plugins/focus/BlockRules.kt` is the shared, JVM-tested schedule engine. Weekly rules are recalculated from Calendar dates on the phone, including yesterday’s overnight period and the next week. There is no 30-occurrence horizon. Durations measure real elapsed minutes. DST gaps advance according to Android Calendar and weekly schedules follow the current local timezone.
- `plugins/focus/FocusPackage.kt` persists complete rule definitions in app-private preferences using a synchronous commit before reporting success. JavaScript is not the source of truth. Date/time changes, normal boot, package upgrades, exact-alarm access grants and service reconnection reconcile native boundaries.
- Duration blocks use both wall and monotonic deadlines on the same boot. After reboot they use the stored wall end. All windows are half-open: start <= now < end. At the end, the full-screen cover is removed and app launches are allowed. Overlaps use the union of active rules; one app’s cover shows its last applicable end.
- App-opening metadata is observed, with screen-content retrieval disabled. A full-screen `TYPE_ACCESSIBILITY_OVERLAY` consumes touches over the selected app. An independent native Handler clears it at the next end even when React is suspended. AlarmManager schedules boundary wakeups. If timing access is revoked, the native service falls back to inexact alarms and reevaluates windows on every app opening; the UI warns instead of claiming reliable scheduled timing.
- Rules survive navigation/process recreation and normal device reboot. Explicit sign-out/account change clears native blocks so another student never inherits them. Legacy timer data is retained locally but is not mounted or allowed to release the new rules. Former Focus notifications are cancelled for the signed-in account.
- Removing/toggling a schedule reconciles immediately. Editing commits a replacement only after validation. Essential-app eligibility is checked again by native code.

## Permission and recovery handling

The in-app help covers:

- Accessibility declined, enabled-but-not-connected, revoked, or service/overlay failure.
- Missing Alarms & reminders access, including a fresh install or phone restore.
- Sideloaded APK Restricted settings: only if the student trusts this build, Android App info → More → Allow restricted settings, followed by Android’s normal Accessibility confirmation. Managed-device restrictions cannot be bypassed.
- OEM battery restrictions and Auto-start; a link opens battery settings for the student to review. No automatic battery/security change is made.
- Force-stop: Android prevents background work until the student reopens the app. There is no claim that an app can bypass force-stop or prevent uninstall/permission revocation.
- Emergency release, removing schedules, clearing all schedules, and disabling the Accessibility service. Essential phone controls remain accessible.

Notifications, Usage Access, a VPN, device-administrator access and an additional draw-over-other-apps grant are not required by this blocker. Expo’s development support may separately declare overlay access; this feature uses the Accessibility overlay.

This feature blocks whole apps. It does not inspect YouTube channels, filter Shorts, block websites, or promise coverage of cloned apps/work profiles. Split-screen, picture-in-picture, permission revocation and vendor-specific battery management must be checked on the target phone. No promise of a bypass-proof restriction or flawless behavior on every Android version is made.

Official references: [AccessibilityService](https://developer.android.com/reference/android/accessibilityservice/AccessibilityService), [scheduling and permission revocation](https://developer.android.com/develop/background-work/services/alarms), [Android restricted settings](https://support.google.com/android/answer/12623953). Review Google Play’s Accessibility declarations before public distribution; no store approval is claimed.

## Validation and phone test

    node scripts/test-app-blocker.cjs
    npm run typecheck -w @campusflow/mobile

The first command tests JS form validation and compiles/runs the actual native schedule engine using the locally cached Kotlin compiler. It covers start/end boundaries, union/overlap, overnight periods, long-term weekly recurrence, DST, timezone changes, monotonic expiry, reboot wall-end recovery, and skipping a current occurrence while preserving future occurrences.

`scripts/serve-blocker-preview.cjs` serves the actual screen with clearly labelled test-only auth/native adapters at localhost:8090. Browser UI checks cover app selection, persistent form editing, permission denial/retry, immediate blocking UI, confirmed emergency release, timing access, and saving a weekly schedule. This is not evidence of a real Android overlay. The earlier timer-only browser script and failed emulator smoke screenshots are superseded and must not be used as proof of the new blocker.

The mobile typecheck has pre-existing Merge Sort errors (steps missing array/stack). Keep those distinct from blocker checks.

Phone acceptance steps:

1. Install the Focus APK, sign in, open Tools → Focus Blocker. Both this and Profile → Focus Blocker must show the same saved blocks.
2. Decline Accessibility: no block may be claimed active. Reopen setup and grant it manually; check connected status.
3. Select one nonessential app, including preinstalled YouTube if present, choose 2 min test and start. Open it by icon and the dashboard test button. Confirm the full-screen cover and release time. Essential Settings and calls remain reachable.
4. Leave Citians, keep the cover visible, and verify it disappears at expiry without needing to reopen Citians or use the network.
5. Schedule a one-time block a few minutes ahead. Deny timing access first; saving must explain the missing access. Grant it, save, leave Citians, open the chosen app before the start and observe start/end boundaries.
6. Save an overnight weekly rule and an overlapping short rule. Verify an app stays blocked until the last applicable end. Emergency release skips only current occurrences.
7. Test navigation, app swipe-away, normal restart/unlock, timezone change, permission revocation, uninstalled selected apps and battery restrictions. Android force-stop is an expected limitation, not a passing test.
8. Test TalkBack, large font, small screen, rotation, keyboard, notifications, split-screen/PiP and the device’s emergency/calling flows.

No attached physical phone is available in this workspace. Pure engine and UI adapter tests do not replace these device acceptance checks.

## Current test build and results

- EAS `focus-preview` finished successfully on 2026-12-18 at 18:09 UTC. [Build record](https://expo.dev/accounts/sudharsan12914/projects/campusflow/builds/dfb1a7a9-7e31-4928-bcba-e8324df454e8), [signed Android test APK](https://expo.dev/artifacts/eas/2I0hbOiL8yWIylKPfbiECnjaEBLeAf6nyOoA_RvLRls.apk).
- Full local `:app:compileDebugKotlin` passed. The blocker module also compiled directly against Android 36 / React Native 0.81.5.
- Native schedule tests and JS form checks passed. Guided browser adapter checks passed for selection, text editing, permission decline/retry, creating a block, confirmed early release and weekly scheduling. The actual Expo web route and setup-help screen also loaded successfully.
- The mobile typecheck still fails on the pre-existing Merge Sort `array`/`stack` type errors, with no Focus errors reported.
- Real-phone Accessibility overlays, release timing and OEM behaviour remain the phone acceptance checks above. No Firebase deployment or Git push was performed for this blocker change.
