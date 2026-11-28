# Security Specification — Wisdom Keys Firestore Rules

## 1. Data Invariants
1. **Strict Owner Isolation**: Every user profile (`/users/{userId}`), deck (`/users/{userId}/decks/{deckId}`), and archive record (`/users/{userId}/archive/{entryId}`) is strictly readable and writable ONLY by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **Master Gate Parent Existence**: No deck or archive entry may be created under `/users/{userId}` unless the parent `/users/{userId}` document already exists.
3. **Immutable Identity & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt` must equal `request.time` on create and `updatedAt` must equal `request.time` on create and update.
4. **Strict Volumetric & Schema Bounds**: Every string field enforces exact `maxLength` bounds from `firebase-blueprint.json`; `keys` must have exactly 30 entries; `completedDays` <= 30; `tags` <= 10; document IDs must match `^[a-zA-Z0-9_\-]+$` and length <= 128.
5. **Action-Scoped Updates**: Every `update` rule requires `isValid[Entity](incoming())` AND an explicit `affectedKeys().hasOnly(...)` action allowlist.

## 2. The Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/uid_alice/decks/deck_1` with `auth = null`.
2. **Cross-Tenant Read**: `GET /users/uid_alice/archive/entry_1` authenticated as `uid_bob`.
3. **Unverified Email Write**: `CREATE /users/uid_alice` where `auth.token.email_verified == false`.
4. **Identity Spoofing on Create**: `CREATE /users/uid_alice/decks/deck_1` with `ownerId: "uid_bob"`.
5. **Ghost / Shadow Field Injection**: `CREATE /users/uid_alice` with extra field `isAdmin: true`.
6. **ID Poisoning Attack**: `CREATE /users/uid_alice/decks/../../evil$id!` with invalid characters or >128 char ID.
7. **Timestamp Forgery**: `CREATE /users/uid_alice/archive/entry_1` with client-supplied past `createdAt` (`!= request.time`).
8. **Immutable Field Tampering**: `UPDATE /users/uid_alice/archive/entry_1` modifying `ownerId` or `createdAt`.
9. **Deck Key Count Poisoning**: `CREATE /users/uid_alice/decks/deck_1` with `keys: []` (size != 30) or `total_days: 99`.
10. **Volumetric Oversize Attack**: `UPDATE /users/uid_alice/archive/entry_1` with `reflectionNote` of length 3001.
11. **Unbounded Array Attack**: `UPDATE /users/uid_alice/archive/entry_1` with `tags` array containing 11 items.
12. **Orphaned Subcollection Write**: `CREATE /users/uid_new/decks/deck_1` before `/users/uid_new` exists.
