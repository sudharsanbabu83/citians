import { spawnSync } from 'node:child_process';
const env = { ...process.env, CITIANS_FOCUS_NATIVE: 'true', EXPO_PUBLIC_CITIANS_FOCUS: 'true', EXPO_PUBLIC_FOCUS_BLOCKING: 'true' };
for (const command of ['node scripts/check-eas-build.mjs android', 'npx expo prebuild --platform android --no-install', 'npx eas-cli build --profile focus-preview --platform android']) {
  const result = spawnSync(command, { shell: true, stdio: 'inherit', env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
