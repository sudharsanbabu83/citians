// Isolated emulator smoke test of the actual native accessibility service.
// It installs the local debug APK, seeds a native rule fixture (no JS loop), and restores settings.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const serial = process.env.FOCUS_TEST_SERIAL || 'emulator-5554';
if (!serial.startsWith('emulator-')) throw Error('This script only operates on an Android emulator.');
const pkg = 'com.campusflow.app';
const component = pkg + '/com.campusflow.focus.FocusService';
const adb = (...args) => execFileSync('adb', ['-s', serial, ...args], { encoding: 'utf8', timeout: 120000 }).trim();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const screenshot = name => {
  const result = execFileSync('adb', ['-s', serial, 'exec-out', 'screencap', '-p'], { maxBuffer: 8 * 1024 * 1024 });
  fs.writeFileSync('.expo/focus-evidence/' + name + '.png', result);
};
(async () => {
  assert.equal(adb('shell', 'getprop', 'ro.kernel.qemu'), '1');
  const previous = adb('shell', 'settings', 'get', 'secure', 'enabled_accessibility_services');
  const enabled = adb('shell', 'settings', 'get', 'secure', 'accessibility_enabled');
  let existing = '';
  try { existing = adb('shell', 'pm', 'path', pkg); } catch {}
  if (existing) throw Error('Refusing to replace a pre-existing Citians installation. Use a dedicated emulator.');
  const apk = process.env.FOCUS_TEST_APK || path.join(os.tmpdir(), 'citians-focus-build/android/app/build/outputs/apk/debug/app-debug.apk');
  const fixture = path.join(os.tmpdir(), 'citians-focus-rule.xml');
  fs.mkdirSync('.expo/focus-evidence', { recursive: true });
  try {
    adb('install', '-t', apk);
    const uptime = Number(adb('shell', 'cat', '/proc/uptime').split(' ')[0]);
    const wall = Number(adb('shell', 'date', '+%s')) * 1000;
    const boot = Number(adb('shell', 'settings', 'get', 'global', 'boot_count'));
    const rule = { uid: 'test-fixture', id: 'offline-expiry', goal: 'Two Pointers test', uri: 'campusflow://focus', apps: ['host.exp.exponent'], end: wall + 18000, elapsedEnd: Math.floor(uptime * 1000) + 18000, boot };
    const scheduled = { id: 'routine-overlap', goal: 'Scheduled revision', apps: ['host.exp.exponent'], start: wall, end: wall + 45000 };
    const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
    fs.writeFileSync(fixture, '<?xml version="1.0" encoding="utf-8"?><map><string name="rule">' + escape(JSON.stringify(rule)) + '</string><string name="plans">' + escape(JSON.stringify([scheduled])) + '</string></map>');
    adb('push', fixture, '/data/local/tmp/citians-focus-rule.xml');
    adb('shell', 'run-as', pkg, 'mkdir', '-p', 'shared_prefs');
    adb('shell', 'run-as', pkg, 'cp', '/data/local/tmp/citians-focus-rule.xml', 'shared_prefs/citians_focus_private.xml');
    // Test-fixture authorization on an emulator. Production uses the in-app disclosure and manual Settings flow.
    adb('shell', 'settings', 'put', 'secure', 'enabled_accessibility_services', previous === 'null' ? component : previous + ':' + component);
    adb('shell', 'settings', 'put', 'secure', 'accessibility_enabled', '1');
    await sleep(4000);
    adb('shell', 'monkey', '-p', 'host.exp.exponent', '-c', 'android.intent.category.LAUNCHER', '1');
    await sleep(4000);
    const before = adb('shell', 'dumpsys', 'window', 'windows');
    fs.writeFileSync('.expo/focus-evidence/android-window-before.txt', before);
    screenshot('android-interruption');
    assert.match(before, /ACCESSIBILITY_OVERLAY|ty=2032/, 'Expected a real accessibility overlay over the selected app');
    await sleep(Math.max(1000, rule.end - Date.now() + 2000));
    assert.match(adb('shell', 'dumpsys', 'window', 'windows'), /ACCESSIBILITY_OVERLAY|ty=2032/, 'Scheduled source must outlive the manual source');
    await sleep(Math.max(1000, scheduled.end - Date.now() + 3000));
    const after = adb('shell', 'dumpsys', 'window', 'windows');
    screenshot('android-after-expiry');
    assert.doesNotMatch(after, /ACCESSIBILITY_OVERLAY|ty=2032/, 'Overlay must expire without the JS screen or network');
    console.log('Android emulator passed selected-app intervention, overlapping sources and native offline expiry. Test installation and settings restored.');
  } finally {
    if (previous === 'null') adb('shell', 'settings', 'delete', 'secure', 'enabled_accessibility_services');
    else adb('shell', 'settings', 'put', 'secure', 'enabled_accessibility_services', previous);
    adb('shell', 'settings', 'put', 'secure', 'accessibility_enabled', enabled === 'null' ? '0' : enabled);
    try { adb('uninstall', pkg); } catch {}
    if (fs.existsSync(fixture)) fs.unlinkSync(fixture);
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
