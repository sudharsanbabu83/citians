import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import { z } from 'zod';
import { AUDIT_ACTIONS, COLLECTIONS } from '@campusflow/shared';

import { assertRole } from '../utils/auth';
import { writeAuditLog } from '../utils/audit';
import { callableOptions } from '../utils/callableOptions';
import { auth, db } from '../utils/firebase';

const accountStatusSchema = z.object({
  userId: z.string().min(1),
  isActive: z.boolean(),
  reason: z.string().trim().min(3).max(500),
});

/** Disable or restore an account in both Firebase Auth and its app profile. */
export const setUserAccountStatus = onCall(callableOptions, async (request) => {
  const actor = await assertRole(request, ['ADMIN', 'SUPER_ADMIN']);
  const parsed = accountStatusSchema.safeParse(request.data);
  if (!parsed.success) throw new HttpsError('invalid-argument', parsed.error.errors[0]?.message);

  const input = parsed.data;
  if (input.userId === actor.uid) {
    throw new HttpsError('failed-precondition', 'You cannot change your own Super Admin access.');
  }

  const targetRef = db.collection(COLLECTIONS.USERS).doc(input.userId);
  const target = await targetRef.get();
  if (!target.exists) throw new HttpsError('not-found', 'User not found.');
  if (target.data()?.role !== 'STUDENT') {
    throw new HttpsError('permission-denied', 'Only student accounts can be changed here.');
  }

  await auth.updateUser(input.userId, { disabled: !input.isActive });
  if (!input.isActive) await auth.revokeRefreshTokens(input.userId);
  await targetRef.update({
    isActive: input.isActive,
    accountActionReason: input.reason,
    accountActionBy: actor.uid,
    accountActionAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  await writeAuditLog({
    actorUserId: actor.uid,
    action: AUDIT_ACTIONS.USER_ACCOUNT_STATUS_CHANGED,
    entityType: 'user',
    entityId: input.userId,
    metadata: { isActive: input.isActive, reason: input.reason },
  });
  return { userId: input.userId, isActive: input.isActive };
});

/** Permanently remove a student account and its login credentials. */
export const deleteStudentAccount = onCall(callableOptions, async (request) => {
  const actor = await assertRole(request, ['ADMIN', 'SUPER_ADMIN']);
  const parsed = z.object({ userId: z.string().min(1), reason: z.string().trim().min(3).max(500) }).safeParse(request.data);
  if (!parsed.success) throw new HttpsError('invalid-argument', parsed.error.errors[0]?.message);
  const { userId, reason } = parsed.data;
  if (userId === actor.uid) throw new HttpsError('failed-precondition', 'You cannot remove your own account.');
  const userRef = db.collection(COLLECTIONS.USERS).doc(userId);
  const userSnap = await userRef.get();
  if (!userSnap.exists) throw new HttpsError('not-found', 'Student not found.');
  if (userSnap.data()?.role !== 'STUDENT') throw new HttpsError('permission-denied', 'Only student accounts can be removed.');
  await writeAuditLog({ actorUserId: actor.uid, action: AUDIT_ACTIONS.STUDENT_ACCOUNT_DELETED, entityType: 'user', entityId: userId, metadata: { reason, email: userSnap.data()?.email ?? null } });
  try { await auth.deleteUser(userId); } catch (error) {
    if ((error as { code?: string }).code !== 'auth/user-not-found') throw error;
  }
  await db.recursiveDelete(userRef);
  await db.recursiveDelete(db.collection(COLLECTIONS.STUDENTS).doc(userId));
  await db.recursiveDelete(db.collection(COLLECTIONS.NETWORK_PROFILES).doc(userId));
  const matches = await db.collection(COLLECTIONS.STUDENTS).where('userId', '==', userId).get();
  await Promise.all(matches.docs.map((student) => db.recursiveDelete(student.ref)));
  return { userId, deleted: true };
});
