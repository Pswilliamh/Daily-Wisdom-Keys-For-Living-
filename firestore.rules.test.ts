/**
 * Phase 0 Security Rules Verification Specification (Dirty Dozen Payloads)
 * Designed for verification against firestore.rules using @firebase/rules-unit-testing.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Deck Read',
    operation: 'get',
    path: '/users/uid_alice/decks/deck_stoic',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-Tenant Archive Read',
    operation: 'get',
    path: '/users/uid_alice/archive/entry_01',
    auth: { uid: 'uid_bob', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Profile Create',
    operation: 'create',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', email_verified: false },
    payload: { uid: 'uid_alice', displayName: 'Alice' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Owner Identity Spoofing on Deck Create',
    operation: 'create',
    path: '/users/uid_alice/decks/deck_spoof',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { ownerId: 'uid_bob', book_id: 'deck_spoof', total_days: 30 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Profile Create',
    operation: 'create',
    path: '/users/uid_alice',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { uid: 'uid_alice', displayName: 'Alice', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/users/uid_alice/decks/bad$id_with_invalid_chars',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { ownerId: 'uid_alice', book_id: 'bad$id' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/users/uid_alice/archive/entry_forged',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { ownerId: 'uid_alice', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    path: '/users/uid_alice/archive/entry_01',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { ownerId: 'uid_mallory' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Invalid Deck Key Array Size',
    operation: 'create',
    path: '/users/uid_alice/decks/deck_short',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { ownerId: 'uid_alice', book_id: 'deck_short', total_days: 30, keys: [] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Reflection Note Oversize Attack (>3000 chars)',
    operation: 'update',
    path: '/users/uid_alice/archive/entry_01',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { reflectionNote: 'x'.repeat(3001) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded Tags Array (>10 items)',
    operation: 'update',
    path: '/users/uid_alice/archive/entry_01',
    auth: { uid: 'uid_alice', email_verified: true },
    payload: { tags: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned Subcollection Create Without Parent User Doc',
    operation: 'create',
    path: '/users/uid_orphan/decks/deck_1',
    auth: { uid: 'uid_orphan', email_verified: true },
    payload: { ownerId: 'uid_orphan', book_id: 'deck_1', total_days: 30 },
    expected: 'PERMISSION_DENIED',
  },
];
