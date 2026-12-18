import { randomBytes } from 'node:crypto';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { db } from '../utils/firebase';
import { assertRole } from '../utils/auth';
import { callableOptions } from '../utils/callableOptions';

// Private, bounded rooms. No installed apps, usage logs or individual histories reach the server.
export const focusRoom = onCall({ ...callableOptions, cors: [
  ...callableOptions.cors, 'http://localhost:8082', 'http://localhost:8083',
  'https://campusflow-f798c.web.app', 'https://campusflow-f798c.firebaseapp.com',
] }, async request => {
  const user = await assertRole(request, ['STUDENT']);
  if (user.role !== 'STUDENT' || request.auth?.token.email_verified !== true ||
    !request.auth?.token.email?.toString().toLowerCase().endsWith('@citchennai.net')) {
    throw new HttpsError('permission-denied', 'Use a verified student college account.');
  }
  const data = request.data as { action?: string; code?: string; goal?: string; minutes?: number; consent?: boolean };
  const action = data.action;
  if (!['create', 'join', 'leave', 'start', 'end'].includes(action ?? '')) throw new HttpsError('invalid-argument', 'Choose a room action.');
  const code = action === 'create' ? randomBytes(6).toString('hex').toUpperCase() : String(data.code ?? '').toUpperCase();
  if (!/^[A-F0-9]{12}$/.test(code)) throw new HttpsError('invalid-argument', 'Check the invite code.');
  const ref = db.collection('focusRooms').doc(code);
  const rate = db.collection('focusRoomRate').doc(user.uid);
  const now = Date.now();
  await db.runTransaction(async tx => {
    const [roomDoc, rateDoc] = await Promise.all([tx.get(ref), tx.get(rate)]);
    if (now - (rateDoc.data()?.lastAction ?? 0) < 1500) throw new HttpsError('resource-exhausted', 'Wait a moment and try again.');
    if (action === 'create') {
      if (data.consent !== true) throw new HttpsError('failed-precondition', 'Consent is required to share your name in this room.');
      const goal = String(data.goal ?? '').trim();
      if (!goal || goal.length > 140) throw new HttpsError('invalid-argument', 'Choose a short room goal.');
      tx.create(ref, { hostId: user.uid, memberIds: [user.uid], names: { [user.uid]: user.name || 'Student' },
        goal, expiresAt: now + 86400000, deadline: null, ended: false, revision: 1 });
    } else {
      const room = roomDoc.data();
      if (!room || room.expiresAt <= now || room.ended) throw new HttpsError('not-found', 'This room has ended.');
      const members: string[] = room.memberIds;
      if (action === 'join') {
        if (data.consent !== true) throw new HttpsError('failed-precondition', 'Consent is required to share your name.');
        if (!members.includes(user.uid) && members.length >= 8) throw new HttpsError('resource-exhausted', 'This room is full.');
        tx.update(ref, { memberIds: [...new Set([...members, user.uid])], names: { ...room.names, [user.uid]: user.name || 'Student' } });
      } else {
        if (!members.includes(user.uid)) throw new HttpsError('permission-denied', 'Join this room first.');
        if (action === 'leave') {
          const names = { ...room.names }; delete names[user.uid];
          tx.update(ref, { memberIds: members.filter(id => id !== user.uid), names, ended: room.hostId === user.uid });
        } else {
          if (room.hostId !== user.uid) throw new HttpsError('permission-denied', 'Only the host can change the room timer.');
          if (action === 'start' && room.deadline && room.deadline > now) return;
          if (action === 'start' && (!Number.isInteger(data.minutes) || data.minutes! < 1 || data.minutes! > 180)) throw new HttpsError('invalid-argument', 'Choose 1–180 minutes.');
          tx.update(ref, { deadline: action === 'start' ? now + data.minutes! * 60000 : now,
            ended: action === 'end', revision: room.revision + 1 });
        }
      }
    }
    tx.set(rate, { lastAction: now });
  });
  return { code, serverTime: now };
});

// Exported only in an explicitly opted-in backend build. No scheduler in the default rollout.
export const expireFocusRooms = process.env.CITIANS_FOCUS_ROOMS_BACKEND === 'true'
  ? onSchedule({ schedule: 'every 24 hours', region: 'asia-south1' }, async () => {
    const expired = await db.collection('focusRooms').where('expiresAt', '<=', Date.now()).limit(500).get();
    const batch = db.batch();
    expired.docs.forEach(room => batch.delete(room.ref));
    await batch.commit();
  }) : undefined;
