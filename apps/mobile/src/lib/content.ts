import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';

import { db } from '@/src/config/firebase';
import { toDate } from '@/src/lib/dates';
import { COLLECTIONS } from '@campusflow/shared';

export type OpeningSpotlightTarget = 'EVENTS' | 'EVENT_DETAIL' | 'CODE_TOGETHER' | 'NETWORK' | 'FOCUS';

export interface OpeningSpotlight {
  id: string;
  kind: 'EVENT' | 'TECH' | 'COMPETITION' | 'GENERAL';
  title: string;
  message: string;
  actionLabel: string;
  target: OpeningSpotlightTarget;
  targetId?: string | null;
  emoji: string;
  accentColor: string;
  published: boolean;
  startsAt?: unknown;
  endsAt?: unknown;
  createdAt?: unknown;
}

export async function fetchPublishedOpeningSpotlights(): Promise<OpeningSpotlight[]> {
  try {
    const snapshot = await getDocs(query(
      collection(db, COLLECTIONS.OPENING_SPOTLIGHTS),
      where('published', '==', true),
      limit(30),
    ));
    const now = Date.now();
    return snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() } as OpeningSpotlight))
      .filter((item) => {
        const startsAt = toDate(item.startsAt)?.getTime();
        const endsAt = toDate(item.endsAt)?.getTime();
        return (!startsAt || startsAt <= now) && (!endsAt || endsAt >= now);
      })
      .sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0));
  } catch {
    return [];
  }
}
