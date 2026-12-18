# Recent Citians changes

## Learning and daily challenges

- Add interactive Two Pointers and Sliding Window lessons, including variable windows, narrated stories, animated tiles and Java walkthroughs.
- Add a problem visualizer with Java execution traces and interactive explanation flows for supported problem patterns.
- Add Logic Lab sample challenges, touch/answer sounds, reward effects and an admin challenge studio with audience-targeting rules and indexes.

## Focus Blocker

- Consolidate the old Focus Blocker and Citians Focus entry points into one guided Android app-blocking workflow; replace the timer dashboard.
- Add an installed-app picker, immediate blocks, one-time schedules, weekly recurrence, native expiry, overlapping-block handling and confirmed early release.
- Add permission disclosure, service-health checks, troubleshooting and essential-app exclusions. Web, Expo Go and unsupported builds explain their limitations.
- Add the Android config plugin, native schedule engine, build hooks and a dedicated `focus-preview` APK profile. Run `npm run build:mobile:focus` from the repository root.
- Fix the app-picker failure on newer Android targets by replacing the restricted `Settings.Secure.ENABLED_INPUT_METHODS` lookup with `InputMethodManager.enabledInputMethodList`.
- Keep app selections and block schedules on the phone. See [the Focus handoff and device test guide](apps/mobile/src/features/focus/README.md).

## Video feed

- Adapt video layout to media dimensions and improve page snapping on native and web.
- Prepare adjacent videos for smoother swipes, stop playback on navigation/backgrounding and keep the mute preference across clips.
- Preserve media dimensions during upload/feed loading.

## Campus network, branding and consistency

- Refine network profile editing and saving, discovery and teammate matching flows.
- Add lesson-linked consistency streaks, Firebase streak syncing and Android streak-widget support.
- Refresh the Citians header/butterfly assets, animated butterfly loaders and campus interaction components.
- Remove appearance-changing controls and keep the app's fixed light theme.

## Login and build reliability

- Fix concurrent first-launch device-ID creation and make session refresh/release transactional.
- Separate the five-minute active-device lease from the saved login's inactivity period; handle confirmed device conflicts without treating every network interruption as a replacement login.
- Update Expo entry/configuration, import-meta transformation, Metro watch exclusions, emulator startup tooling and EAS build preparation.
- Exclude local preview evidence, caches and generated build outputs from source/build uploads as appropriate.

## Validation and release status

- Android compilation and native blocker schedule tests passed. The latest keyboard API correction also passed native compilation against Android 36 / React Native 0.81.5.
- Guided blocker UI checks and the actual Expo web blocker route were checked. Browser-native adapters do not prove physical-device enforcement.
- The earlier Focus test APK built successfully: [EAS build record](https://expo.dev/accounts/sudharsan12914/projects/campusflow/builds/dfb1a7a9-7e31-4928-bcba-e8324df454e8). That APK **predates the keyboard lookup fix**; rebuild before retesting the installed-app picker.
- Backend compilation and device-session regression tests passed during the session.
- The mobile typecheck still reports pre-existing Merge Sort step errors involving missing `array`/`stack` fields.
- Focus permission behaviour, overlays and release timing still require acceptance checks on the target Android phone. This commit does not deploy Firebase changes or publish an app-store release. Live Firebase needs a separate deployment for pending backend/rules changes.
