import { describe, it } from 'vitest';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';

import { IDS } from './fixtures';
import { assertFails, assertSucceeds, authedDb, doc, getDoc, seed, setDoc, unauthedDb, updateDoc } from './setup';

const sample = {
  kind: 'PICK', difficulty: 'CORE', title: 'Trace the output', prompt: 'What does this return?',
  insight: 'The second call reuses the first result.', followUp: 'What if the input changes?', label: 'MAKE THE CALL',
  accent: '#315BFF', options: ['1', '2', '3'], codeLines: [], correctIndices: [1],
  audience: { departments: ['cse'], years: ['3'] }, audienceKeys: ['year:3|department:cse'], status: 'PUBLISHED',
  createdAt: 1, updatedAt: 1,
};

describe('Firestore — Logic Lab publishing', () => {
  it('allows admin publishing and student reading a published challenge', async () => {
    await seed(IDS);
    await assertSucceeds(setDoc(doc(authedDb(IDS.admin), 'logicChallenges', 'one'), sample));
    await assertSucceeds(getDoc(doc(authedDb(IDS.studentA), 'logicChallenges', 'one')));
    await assertSucceeds(getDocs(query(collection(authedDb(IDS.studentA), 'logicChallenges'), where('status', '==', 'PUBLISHED'), where('audienceKeys', 'array-contains-any', ['all', 'year:3|department:cse']), orderBy('updatedAt', 'desc'))));
  });

  it('keeps drafts and writes unavailable to students', async () => {
    await seed(IDS);
    await assertSucceeds(setDoc(doc(authedDb(IDS.admin), 'logicChallenges', 'draft'), { ...sample, status: 'DRAFT' }));
    await assertFails(getDoc(doc(authedDb(IDS.studentA), 'logicChallenges', 'draft')));
    await assertFails(setDoc(doc(authedDb(IDS.studentA), 'logicChallenges', 'student-write'), sample));
    await assertFails(updateDoc(doc(authedDb(IDS.studentA), 'logicChallenges', 'draft'), { status: 'PUBLISHED' }));
    await assertFails(getDoc(doc(unauthedDb(), 'logicChallenges', 'draft')));
  });
});
