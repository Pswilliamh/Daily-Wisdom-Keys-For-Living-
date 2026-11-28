import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { ArchiveEntry, UserPreferences, WisdomDeck } from '../types/wisdom';

function sanitizeId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : fallback;
}

function clip(val: string | undefined | null, max: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : '';
  return (str || fallback).slice(0, max);
}

/**
 * Ensures parent /users/{uid} exists before any subcollection write (Master Gate invariant).
 */
export async function ensureUserProfile(
  uid: string,
  prefs: UserPreferences
): Promise<UserPreferences> {
  const safeUid = sanitizeId(uid, 'user');
  const path = `users/${safeUid}`;
  const ref = doc(db, 'users', safeUid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        displayName: typeof data.displayName === 'string' ? data.displayName : prefs.displayName,
        theme: data.theme ?? prefs.theme,
        dateFormat: data.dateFormat ?? prefs.dateFormat,
        bilingualLayout: data.bilingualLayout ?? prefs.bilingualLayout,
        fontSize: data.fontSize ?? prefs.fontSize,
        highContrast: Boolean(data.highContrast),
        reducedMotion: Boolean(data.reducedMotion),
        activeDeckId: typeof data.activeDeckId === 'string' ? data.activeDeckId : prefs.activeDeckId,
        activeDay: typeof data.activeDay === 'number' ? Math.min(30, Math.max(1, data.activeDay)) : prefs.activeDay,
        scrollVaultAutoSync: Boolean(data.scrollVaultAutoSync),
      };
    }

    const payload = {
      uid: safeUid,
      displayName: clip(prefs.displayName, 120, 'Reader'),
      theme: prefs.theme,
      dateFormat: prefs.dateFormat,
      bilingualLayout: prefs.bilingualLayout,
      fontSize: prefs.fontSize,
      highContrast: Boolean(prefs.highContrast),
      reducedMotion: Boolean(prefs.reducedMotion),
      activeDeckId: clip(prefs.activeDeckId, 128, ''),
      activeDay: Math.min(30, Math.max(1, Math.trunc(prefs.activeDay || 1))),
      scrollVaultAutoSync: Boolean(prefs.scrollVaultAutoSync),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return prefs;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserPreferencesCloud(
  uid: string,
  prefs: UserPreferences
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const path = `users/${safeUid}`;
  const ref = doc(db, 'users', safeUid);
  try {
    await updateDoc(ref, {
      displayName: clip(prefs.displayName, 120, 'Reader'),
      theme: prefs.theme,
      dateFormat: prefs.dateFormat,
      bilingualLayout: prefs.bilingualLayout,
      fontSize: prefs.fontSize,
      highContrast: Boolean(prefs.highContrast),
      reducedMotion: Boolean(prefs.reducedMotion),
      activeDeckId: clip(prefs.activeDeckId, 128, ''),
      activeDay: Math.min(30, Math.max(1, Math.trunc(prefs.activeDay || 1))),
      scrollVaultAutoSync: Boolean(prefs.scrollVaultAutoSync),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserPreferences(
  uid: string,
  onData: (prefs: UserPreferences) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid, 'user');
  const path = `users/${safeUid}`;
  const ref = doc(db, 'users', safeUid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        displayName: typeof d.displayName === 'string' ? d.displayName : 'Reader',
        theme: d.theme ?? 'light',
        dateFormat: d.dateFormat ?? 'ja-JP',
        bilingualLayout: d.bilingualLayout ?? 'side-by-side',
        fontSize: d.fontSize ?? 'standard',
        highContrast: Boolean(d.highContrast),
        reducedMotion: Boolean(d.reducedMotion),
        activeDeckId: typeof d.activeDeckId === 'string' ? d.activeDeckId : '',
        activeDay: typeof d.activeDay === 'number' ? d.activeDay : 1,
        scrollVaultAutoSync: Boolean(d.scrollVaultAutoSync),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeUserDecks(
  uid: string,
  onData: (decks: WisdomDeck[]) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid, 'user');
  const path = `users/${safeUid}/decks`;
  const q = query(collection(db, path), where('ownerId', '==', safeUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const decks: WisdomDeck[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          book_id: String(d.book_id ?? docSnap.id),
          title: String(d.title ?? ''),
          title_ja: String(d.title_ja ?? d.title ?? ''),
          author: String(d.author ?? ''),
          author_ja: String(d.author_ja ?? d.author ?? ''),
          category: String(d.category ?? ''),
          category_ja: String(d.category_ja ?? d.category ?? ''),
          source_type: d.source_type === 'MASTER_VAULT' ? 'MASTER_VAULT' : 'USER_UPLOADED_BOOK',
          total_days: 30,
          coverImage: String(d.coverImage ?? ''),
          completedDays: Array.isArray(d.completedDays) ? d.completedDays : [],
          keys: Array.isArray(d.keys) ? d.keys : [],
          scrollVaultSyncedAt: String(d.scrollVaultSyncedAt ?? ''),
          updatedAtIso:
            d.updatedAt && typeof d.updatedAt.toDate === 'function'
              ? d.updatedAt.toDate().toISOString()
              : undefined,
        };
      });
      onData(decks);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createDeckCloud(uid: string, deck: WisdomDeck): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const deckId = sanitizeId(deck.id || deck.book_id, `deck_${Date.now()}`);
  const path = `users/${safeUid}/decks/${deckId}`;
  const ref = doc(db, 'users', safeUid, 'decks', deckId);

  if (!Array.isArray(deck.keys) || deck.keys.length !== 30) {
    throw new Error('Deck must contain exactly 30 sequential daily keys.');
  }

  try {
    await setDoc(ref, {
      ownerId: safeUid,
      book_id: sanitizeId(deck.book_id, deckId),
      title: clip(deck.title, 200, 'Untitled Deck'),
      title_ja: clip(deck.title_ja, 200, clip(deck.title, 200, '無題のデッキ')),
      author: clip(deck.author, 150, 'Unknown Author'),
      author_ja: clip(deck.author_ja, 150, clip(deck.author, 150, '著者不明')),
      category: clip(deck.category, 80, 'Personal Growth'),
      category_ja: clip(deck.category_ja, 80, '自己成長'),
      source_type: deck.source_type === 'MASTER_VAULT' ? 'MASTER_VAULT' : 'USER_UPLOADED_BOOK',
      total_days: 30,
      coverImage: clip(deck.coverImage, 300, ''),
      completedDays: Array.from(new Set(deck.completedDays.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30))).slice(0, 30),
      keys: deck.keys.slice(0, 30),
      scrollVaultSyncedAt: clip(deck.scrollVaultSyncedAt, 64, ''),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDeckProgressCloud(
  uid: string,
  deckId: string,
  completedDays: number[]
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeDeckId = sanitizeId(deckId, 'deck');
  const path = `users/${safeUid}/decks/${safeDeckId}`;
  const ref = doc(db, 'users', safeUid, 'decks', safeDeckId);
  const cleanDays = Array.from(
    new Set(completedDays.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30))
  ).slice(0, 30);

  try {
    await updateDoc(ref, {
      completedDays: cleanDays,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDeckCloud(uid: string, deckId: string): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeDeckId = sanitizeId(deckId, 'deck');
  const path = `users/${safeUid}/decks/${safeDeckId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'decks', safeDeckId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserArchive(
  uid: string,
  onData: (entries: ArchiveEntry[]) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid, 'user');
  const path = `users/${safeUid}/archive`;
  const q = query(collection(db, path), where('ownerId', '==', safeUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: ArchiveEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          deckId: String(d.deckId ?? ''),
          bookTitle: String(d.bookTitle ?? ''),
          bookTitleJa: String(d.bookTitleJa ?? d.bookTitle ?? ''),
          author: String(d.author ?? ''),
          day: Number(d.day ?? 1),
          arc_phase:
            d.arc_phase === 'Mechanics' || d.arc_phase === 'Fruit' ? d.arc_phase : 'Foundation',
          chapter_ref: String(d.chapter_ref ?? ''),
          key_title_en: String(d.key_title_en ?? ''),
          key_title_ja: String(d.key_title_ja ?? ''),
          insight_en: String(d.insight_en ?? ''),
          insight_ja: String(d.insight_ja ?? ''),
          action_prompt_en: String(d.action_prompt_en ?? ''),
          action_prompt_ja: String(d.action_prompt_ja ?? ''),
          topic_en: String(d.topic_en ?? 'General'),
          topic_ja: String(d.topic_ja ?? '一般'),
          archivedDate: String(d.archivedDate ?? '2026-01-01'),
          timezone: String(d.timezone ?? 'UTC'),
          reflectionNote: String(d.reflectionNote ?? ''),
          tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
          scrollVaultStatus:
            d.scrollVaultStatus === 'synced' || d.scrollVaultStatus === 'queued'
              ? d.scrollVaultStatus
              : 'local',
          scrollVaultRecordId: String(d.scrollVaultRecordId ?? ''),
          updatedAtIso:
            d.updatedAt && typeof d.updatedAt.toDate === 'function'
              ? d.updatedAt.toDate().toISOString()
              : undefined,
        };
      });
      entries.sort((a, b) => b.archivedDate.localeCompare(a.archivedDate) || b.day - a.day);
      onData(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createArchiveEntryCloud(
  uid: string,
  entry: ArchiveEntry
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const entryId = sanitizeId(entry.id, `arc_${Date.now()}`);
  const path = `users/${safeUid}/archive/${entryId}`;
  const ref = doc(db, 'users', safeUid, 'archive', entryId);

  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(entry.archivedDate)
    ? entry.archivedDate
    : new Date().toISOString().slice(0, 10);

  try {
    await setDoc(ref, {
      ownerId: safeUid,
      deckId: sanitizeId(entry.deckId, 'deck'),
      bookTitle: clip(entry.bookTitle, 200, 'Untitled'),
      bookTitleJa: clip(entry.bookTitleJa, 200, clip(entry.bookTitle, 200, '無題')),
      author: clip(entry.author, 150, 'Unknown'),
      day: Math.min(30, Math.max(1, Math.trunc(entry.day))),
      arc_phase: entry.arc_phase,
      chapter_ref: clip(entry.chapter_ref, 120, 'Section'),
      key_title_en: clip(entry.key_title_en, 200, 'Wisdom Key'),
      key_title_ja: clip(entry.key_title_ja, 200, '知恵の鍵'),
      insight_en: clip(entry.insight_en, 1200, 'Insight'),
      insight_ja: clip(entry.insight_ja, 1200, '洞察'),
      action_prompt_en: clip(entry.action_prompt_en, 400, 'Action'),
      action_prompt_ja: clip(entry.action_prompt_ja, 400, '実践'),
      topic_en: clip(entry.topic_en, 80, 'Wisdom'),
      topic_ja: clip(entry.topic_ja, 80, '知恵'),
      archivedDate: validDate,
      timezone: clip(entry.timezone, 80, 'UTC'),
      reflectionNote: clip(entry.reflectionNote, 3000, ''),
      tags: entry.tags.map((t) => clip(t, 40)).filter(Boolean).slice(0, 10),
      scrollVaultStatus: entry.scrollVaultStatus,
      scrollVaultRecordId: clip(entry.scrollVaultRecordId, 128, ''),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateArchiveReflectionCloud(
  uid: string,
  entryId: string,
  reflectionNote: string,
  tags: string[]
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeEntryId = sanitizeId(entryId, 'entry');
  const path = `users/${safeUid}/archive/${safeEntryId}`;
  const ref = doc(db, 'users', safeUid, 'archive', safeEntryId);

  try {
    await updateDoc(ref, {
      reflectionNote: clip(reflectionNote, 3000, ''),
      tags: tags.map((t) => clip(t, 40)).filter(Boolean).slice(0, 10),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateArchiveScrollVaultStatusCloud(
  uid: string,
  entryId: string,
  status: 'local' | 'queued' | 'synced',
  recordId: string
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeEntryId = sanitizeId(entryId, 'entry');
  const path = `users/${safeUid}/archive/${safeEntryId}`;
  const ref = doc(db, 'users', safeUid, 'archive', safeEntryId);

  try {
    await updateDoc(ref, {
      scrollVaultStatus: status,
      scrollVaultRecordId: clip(recordId, 128, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteArchiveEntryCloud(uid: string, entryId: string): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeEntryId = sanitizeId(entryId, 'entry');
  const path = `users/${safeUid}/archive/${safeEntryId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'archive', safeEntryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
