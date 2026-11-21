import { COLLECTIONS } from '@campusflow/shared';
import { doc, setDoc, type Firestore } from 'firebase/firestore';

export const IDS = {
  admin: 'admin-001',
  hod: 'hod-cse-001',
  studentA: 'student-a-001',
  studentB: 'student-b-001',
  deptCse: 'cse',
  deptEce: 'ece',
  notificationA: 'notif-a-001',
  auditLog: 'audit-001',
  deviceToken: 'token-a-001',
} as const;

export type SeedIds = typeof IDS;

export async function seedBaseData(db: Firestore, ids: SeedIds = IDS): Promise<void> {
  const users = [
    { uid: ids.admin, name: 'Admin', email: 'admin@test.net', role: 'ADMIN' as const },
    { uid: ids.hod, name: 'HOD CSE', email: 'hod.cse@test.net', role: 'HOD' as const },
    { uid: ids.studentA, name: 'Student A', email: 'student.a@test.net', role: 'STUDENT' as const },
    { uid: ids.studentB, name: 'Student B', email: 'student.b@test.net', role: 'STUDENT' as const },
  ];

  for (const user of users) {
    await setDoc(doc(db, COLLECTIONS.USERS, user.uid), {
      uid: user.uid,
      name: user.name,
      email: user.email,
      phone: '',
      role: user.role,
      isActive: true,
    });
  }

  await setDoc(doc(db, COLLECTIONS.DEPARTMENTS, ids.deptCse), {
    name: 'Computer Science',
    code: 'CSE',
    hodId: ids.hod,
    isActive: true,
  });

  await setDoc(doc(db, COLLECTIONS.DEPARTMENTS, ids.deptEce), {
    name: 'Electronics',
    code: 'ECE',
    hodId: null,
    isActive: true,
  });

  await setDoc(doc(db, COLLECTIONS.HODS, ids.hod), {
    userId: ids.hod,
    departmentId: ids.deptCse,
    designation: 'Head of Department',
  });

  await setDoc(doc(db, COLLECTIONS.STUDENTS, ids.studentA), {
    userId: ids.studentA,
    registerNumber: '21CSE001',
    departmentId: ids.deptCse,
    year: '3',
    section: 'A',
  });

  await setDoc(doc(db, COLLECTIONS.STUDENTS, ids.studentB), {
    userId: ids.studentB,
    registerNumber: '21ECE001',
    departmentId: ids.deptEce,
    year: '3',
    section: 'B',
  });

  await setDoc(doc(db, COLLECTIONS.NOTIFICATIONS, ids.notificationA), {
    userId: ids.studentA,
    title: 'Event registration confirmed',
    body: 'Your request was submitted',
    type: 'EVENT_REGISTRATION_CONFIRMED',
    entityType: 'eventRegistration',
    entityId: 'event-registration-001',
    isRead: false,
  });

  await setDoc(doc(db, COLLECTIONS.AUDIT_LOGS, ids.auditLog), {
    actorUserId: ids.admin,
    action: 'USER_PROVISIONED',
    entityType: 'user',
    entityId: ids.studentA,
  });

  await setDoc(doc(db, COLLECTIONS.DEVICE_TOKENS, ids.deviceToken), {
    userId: ids.studentA,
    token: 'fcm-token-demo',
    platform: 'android',
  });

}
