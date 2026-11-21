import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  type DocumentData,
} from 'firebase/firestore';
import { COLLECTIONS } from '@campusflow/shared';

import { db } from '../config/firebase';

export async function listCollection<T extends DocumentData>(
  collectionName: string,
  max = 100,
  orderField = 'createdAt'
): Promise<Array<T & { id: string }>> {
  try {
    const q = query(collection(db, collectionName), orderBy(orderField, 'desc'), limit(max));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
  } catch {
    const snap = await getDocs(collection(db, collectionName));
    return snap.docs.slice(0, max).map((d) => ({ id: d.id, ...(d.data() as T) }));
  }
}

export async function getDocument<T extends DocumentData>(
  collectionName: string,
  id: string
): Promise<(T & { id: string }) | null> {
  const snap = await getDoc(doc(db, collectionName, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as T) };
}

export async function upsertDocument(
  collectionName: string,
  id: string,
  data: Record<string, unknown>,
  merge = true
): Promise<void> {
  await setDoc(
    doc(db, collectionName, id),
    { ...data, updatedAt: serverTimestamp() },
    { merge }
  );
}

export async function patchDocument(
  collectionName: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  await updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(collectionName: string, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionName, id));
}

export { COLLECTIONS };
