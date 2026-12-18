// Test-only fixtures use an isolated emulator project. Never run against production.
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
process.env.GCLOUD_PROJECT = 'demo-citians-focus-rooms';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc } = require('firebase/firestore');
const { focusRoom } = require('../packages/functions/lib/focus');
const { db, admin } = require('../packages/functions/lib/utils/firebase');
(async () => {
  const env = await initializeTestEnvironment({ projectId: process.env.GCLOUD_PROJECT,
    firestore: { host: '127.0.0.1', port: Number(process.env.FIRESTORE_EMULATOR_HOST.split(':')[1]), rules: fs.readFileSync('firestore.rules', 'utf8') } });
  try {
    for (const uid of ['host', 'member', 'outsider']) await db.doc('users/' + uid).set({ role: 'STUDENT', isActive: true, name: uid });
    async function invoke(uid, action, fields = {}, domain = 'citchennai.net') {
      return focusRoom.run({ auth: { uid, token: { email: uid + '@' + domain, email_verified: true } }, data: { action, consent: true, ...fields } });
    }
    await db.doc('focusRoomRate/host').delete();
    await assert.rejects(invoke('host', 'create', { goal: 'No consent', consent: false }), error => error.code === 'failed-precondition');
    await assert.rejects(focusRoom.run({ auth: { uid: 'host', token: { email: 'host@citchennai.net', email_verified: false } }, data: { action: 'create', consent: true, goal: 'Unverified' } }), error => error.code === 'permission-denied');
    const created = await invoke('host', 'create', { goal: 'Revise together' });
    const code = created.code;
    await assert.rejects(invoke('host', 'create', { goal: 'Too soon' }));
    const outsider = env.authenticatedContext('outsider').firestore();
    await assertFails(getDoc(doc(outsider, 'focusRooms', code)));
    await assert.rejects(invoke('outsider', 'join', { code }, 'another-college.net'));
    await invoke('member', 'join', { code });
    const member = env.authenticatedContext('member').firestore();
    await assertSucceeds(getDoc(doc(member, 'focusRooms', code)));
    await assertFails(setDoc(doc(member, 'focusRooms', code), { hostId: 'member' }));
    await db.doc('focusRoomRate/member').delete();
    await assert.rejects(invoke('member', 'start', { code, minutes: 25 }));
    await db.doc('focusRoomRate/host').delete();
    await invoke('host', 'start', { code, minutes: 25 });
    const first = (await db.doc('focusRooms/' + code).get()).data().deadline;
    await db.doc('focusRoomRate/host').delete();
    await invoke('host', 'start', { code, minutes: 25 });
    assert.equal((await db.doc('focusRooms/' + code).get()).data().deadline, first);
    await invoke('member', 'leave', { code });
    await assertFails(getDoc(doc(member, 'focusRooms', code)));
    console.log('Private rooms passed membership, consent, college scope, host controls, rate limit and duplicate start checks.');
  } finally {
    await env.cleanup();
    await Promise.all(admin.apps.map(app => app.delete()));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
