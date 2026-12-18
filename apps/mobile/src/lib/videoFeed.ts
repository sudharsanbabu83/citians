import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { COLLECTIONS } from '@campusflow/shared';

import { db } from '@/src/config/firebase';

export type VideoPost = {
  id: string;
  title: string;
  caption: string;
  videoUrl: string;
  storagePath: string;
  creatorId: string;
  creatorName: string;
  width?: number;
  height?: number;
  aspectRatio?: number;
  duration?: number;
  likeCount: number;
  isPublished: boolean;
  createdAt?: unknown;
  liked?: boolean;
  saved?: boolean;
};

function asVideoPost(id: string, data: DocumentData): VideoPost {
  return { id, ...(data as Omit<VideoPost, 'id' | 'liked' | 'saved'>), liked: false, saved: false };
}

export async function fetchVideoFeed(userId: string, savedOnly = false): Promise<VideoPost[]> {
  let posts: VideoPost[];
  if (savedOnly) {
    const savedSnapshot = await getDocs(query(
      collection(db, COLLECTIONS.SAVED_VIDEOS, userId, 'videos'),
      orderBy('savedAt', 'desc'),
      limit(50)
    ));
    const postSnapshots = await Promise.all(savedSnapshot.docs.map((saved) =>
      getDoc(doc(db, COLLECTIONS.VIDEO_POSTS, saved.id))
    ));
    posts = postSnapshots.filter((post) => post.exists() && post.data()?.isPublished === true)
      .map((post) => asVideoPost(post.id, post.data()!));
  } else {
    const snapshot = await getDocs(query(
      collection(db, COLLECTIONS.VIDEO_POSTS),
      where('isPublished', '==', true),
      orderBy('createdAt', 'desc'),
      limit(40)
    ));
    posts = snapshot.docs.map((item) => asVideoPost(item.id, item.data()));
  }

  return Promise.all(posts.map(async (post) => {
    const likeRef = doc(db, COLLECTIONS.VIDEO_POSTS, post.id, 'likes', userId);
    const saveRef = doc(db, COLLECTIONS.SAVED_VIDEOS, userId, 'videos', post.id);
    const [like, save] = await Promise.all([getDoc(likeRef), getDoc(saveRef)]);
    return { ...post, liked: like.exists(), saved: save.exists() };
  }));
}

export async function fetchAdminVideoPosts(): Promise<VideoPost[]> {
  const snapshot = await getDocs(query(
    collection(db, COLLECTIONS.VIDEO_POSTS), orderBy('createdAt', 'desc'), limit(50)
  ));
  return snapshot.docs.map((item) => asVideoPost(item.id, item.data()));
}

export async function publishVideoPost(input: {
  title: string;
  caption: string;
  videoUrl: string;
  storagePath: string;
  creatorId: string;
  creatorName: string;
  width?: number;
  height?: number;
  aspectRatio?: number;
  duration?: number;
}): Promise<string> {
  const result = await addDoc(collection(db, COLLECTIONS.VIDEO_POSTS), {
    ...input,
    likeCount: 0,
    isPublished: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return result.id;
}

export async function toggleVideoLike(postId: string, userId: string): Promise<boolean> {
  const postRef = doc(db, COLLECTIONS.VIDEO_POSTS, postId);
  const likeRef = doc(db, COLLECTIONS.VIDEO_POSTS, postId, 'likes', userId);
  return runTransaction(db, async (transaction) => {
    const [post, like] = await Promise.all([transaction.get(postRef), transaction.get(likeRef)]);
    if (!post.exists() || post.data().isPublished !== true) throw new Error('This video is unavailable.');
    if (like.exists()) {
      transaction.delete(likeRef);
      transaction.update(postRef, { likeCount: Math.max(0, Number(post.data().likeCount ?? 0) - 1), updatedAt: serverTimestamp() });
      return false;
    }
    transaction.set(likeRef, { userId, createdAt: serverTimestamp() });
    transaction.update(postRef, { likeCount: Number(post.data().likeCount ?? 0) + 1, updatedAt: serverTimestamp() });
    return true;
  });
}

export async function toggleVideoSaved(postId: string, userId: string): Promise<boolean> {
  const saveRef = doc(db, COLLECTIONS.SAVED_VIDEOS, userId, 'videos', postId);
  const existing = await getDoc(saveRef);
  if (existing.exists()) {
    await deleteDoc(saveRef);
    return false;
  }
  await setDoc(saveRef, { videoId: postId, savedAt: serverTimestamp() });
  return true;
}
