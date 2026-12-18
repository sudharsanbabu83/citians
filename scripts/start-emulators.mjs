import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const exportDir = join(root, 'emulator-data');
const firebaseCli = join(root, 'node_modules', 'firebase-tools', 'lib', 'bin', 'firebase.js');
const args = ['emulators:start', '--project', 'campusflow-f798c', '--export-on-exit=emulator-data'];
if (existsSync(join(exportDir, 'firebase-export-metadata.json'))) args.push('--import=emulator-data');

const child = spawn(process.execPath, [firebaseCli, ...args], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, FUNCTIONS_DISCOVERY_TIMEOUT: '60000' },
});

child.on('error', (error) => { console.error(error); process.exitCode = 1; });
child.on('exit', (code) => { process.exitCode = code ?? 1; });
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
