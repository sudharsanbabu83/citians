import { spawnSync } from 'node:child_process';
function run(command) {
  const result = spawnSync(command, { shell: true, stdio: 'inherit', env: process.env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run('npm run build:shared --prefix ../..');
// The archive can include an older generated android/ directory. Regenerate
// the native integration so the profile can never ship the retired service.
if (process.env.CITIANS_FOCUS_NATIVE === 'true') run('npx expo prebuild --platform android --no-install');
