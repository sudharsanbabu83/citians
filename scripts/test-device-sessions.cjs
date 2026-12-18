// Uses the Firestore emulator exclusively; never reads or changes real accounts.
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085';
process.env.GCLOUD_PROJECT = 'demo-citians-session-tests';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { Timestamp } = require('firebase-admin/firestore');
const { claimUserSession, refreshUserSession, releaseUserSession } = require('../packages/functions/lib/session');
const { db, admin } = require('../packages/functions/lib/utils/firebase');

async function checkDeviceIdentity() {
  let saved;
  let failRead = false;
  const storage = {
    getItem: async () => {
      if (failRead) { failRead = false; throw new Error('Storage temporarily unavailable'); }
      await Promise.resolve();
      return saved;
    },
    setItem: async (_, value) => { saved = value; },
  };
  function loadDevice() {
    const module = { exports: {} };
    const source = fs.readFileSync('apps/mobile/src/lib/deviceSession.ts', 'utf8');
    const code = ts.transpile(source, { module: ts.ModuleKind.CommonJS, esModuleInterop: true });
    new Function('require', 'module', 'exports', code)(name => {
      if (name.includes('async-storage')) return storage;
      if (name === 'expo-device') return {};
      if (name === 'react-native') return { Platform: { OS: 'web' } };
      throw new Error('Unexpected import: ' + name);
    }, module, module.exports);
    return module.exports;
  }
  const device = loadDevice();
  const ids = await Promise.all(Array.from({ length: 20 }, () => device.getDeviceSessionId()));
  assert.equal(new Set(ids).size, 1, 'Concurrent first-launch calls must use one identity');
  assert.equal(ids[0], saved);
  assert.equal(await loadDevice().getDeviceSessionId(), saved, 'Reload must restore the identity');
  const retry = loadDevice();
  failRead = true;
  await assert.rejects(retry.getDeviceSessionId());
  assert.equal(await retry.getDeviceSessionId(), saved, 'A storage failure must be retryable');
}

(async () => {
  const uid = 'session-test-' + Date.now();
  const userRef = db.doc('users/' + uid);
  const ref = db.doc('userSessions/' + uid);
  const invoke = (handler, sessionId) => handler.run({ auth: { uid, token: {} }, data: { sessionId } });
  const conflict = error => error.code === 'failed-precondition';
  try {
    await checkDeviceIdentity();
    await userRef.set({ role: 'STUDENT', isActive: true, email: 'fixture@citchennai.net', name: 'Test fixture' });
    await assert.rejects(claimUserSession.run({ data: { sessionId: 'device-a-session' } }), error => error.code === 'unauthenticated');
    await invoke(claimUserSession, 'device-a-session');
    await invoke(claimUserSession, 'device-a-session');
    await assert.rejects(invoke(claimUserSession, 'device-b-session'), conflict);
    // An abandoned browser must release after minutes, not the old 30-day login duration.
    await ref.update({ lastSeenAt: Timestamp.fromMillis(Date.now() - 6 * 60_000) });
    await invoke(claimUserSession, 'device-b-session');
    await assert.rejects(invoke(refreshUserSession, 'device-a-session'), conflict);
    await invoke(releaseUserSession, 'device-a-session');
    assert.equal((await ref.get()).data().sessionId, 'device-b-session', 'An old logout must not remove the new owner');
    await invoke(refreshUserSession, 'device-b-session');
    await invoke(releaseUserSession, 'device-b-session');
    assert.equal((await ref.get()).exists, false);
    // Two simultaneous logins must elect one device, including a concurrent refresh.
    const claims = await Promise.allSettled([
      invoke(claimUserSession, 'device-a-session'),
      invoke(claimUserSession, 'device-b-session'),
    ]);
    assert.equal(claims.filter(result => result.status === 'fulfilled').length, 1);
    const winner = (await ref.get()).data().sessionId;
    const loser = winner === 'device-a-session' ? 'device-b-session' : 'device-a-session';
    await Promise.all([invoke(refreshUserSession, winner), invoke(releaseUserSession, loser)]);
    assert.equal((await ref.get()).data().sessionId, winner);
    await ref.update({ lastSeenAt: Timestamp.fromMillis(Date.now() - 6 * 60_000) });
    await Promise.allSettled([invoke(refreshUserSession, winner), invoke(claimUserSession, loser)]);
    assert.ok([winner, loser].includes((await ref.get()).data().sessionId));
    console.log('Device sessions passed: persistent identity, abandoned-session recovery, active-device protection, authentication, old-device rejection, and concurrent claims/releases.');
  } finally {
    await Promise.all([ref.delete(), userRef.delete()]);
    await Promise.all(admin.apps.map(app => app.delete()));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
