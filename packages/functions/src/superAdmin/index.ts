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
  const actor = await assertRole(request, ['SUPER_ADMIN']);
  const parsed = accountStatusSchema.safeParse(request.data);
  if (!parsed.success) throw new HttpsError('invalid-argument', parsed.error.errors[0]?.message);

  const input = parsed.data;
  if (input.userId === actor.uid) {
    throw new HttpsError('failed-precondition', 'You cannot change your own Super Admin access.');
  }

  const targetRef = db.collection(COLLECTIONS.USERS).doc(input.userId);
  const target = await targetRef.get();
  if (!target.exists) throw new HttpsError('not-found', 'User not found.');
  if (target.data()?.role === 'SUPER_ADMIN') {
    throw new HttpsError('permission-denied', 'Super Admin accounts cannot be changed here.');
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
