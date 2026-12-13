# SON CA SMART KIDS AI – Security & Data Invariants Spec

## Phase 0: Core Data Invariants
1. **Strict Tenant & Role Isolation**:
   - Every child, pairing code, assignment, session, observation, message, family log, artwork, and custom material is owned by a `teacherUid`.
   - Teacher A can NEVER read or mutate Teacher B's classroom data.
   - A Parent (verified caregiver) is linked to a child ONLY via `/caregiverLinks/{parentUid}_{childId}` created using an active, unexpired, non-revoked teacher-issued `/pairingCodes/{code}`.
   - A Parent can NEVER `list` `/children` or `/pairingCodes`, NEVER view classmates, and NEVER read `/observations` where `sharedWithFamily != true`.
2. **Child Privacy**:
   - No PII sent to AI endpoints.
   - Children in Guest Mode never write to Firestore.
   - Children playing on an adult-bound device write ONLY through that authenticated adult's verified session scope (`teacherUid` or active `caregiverLink`).
3. **Immutability & Anti-Tampering**:
   - `teacherUid`, `childId`, `createdAt`, `parentUid`, and `senderUid` are immutable on updates.
   - All timestamps checked with Firestore `timestamp` / bounded string validation.
   - String lengths and list sizes are strictly bounded to prevent storage abuse.

## Phase 2: Dirty Dozen Adversarial Payloads (Mitigated by Rules)
1. **Unauthenticated read of `/children`** -> Blocked (`isAuthenticated()` required).
2. **Parent attempting `list` on `/children` to discover classmates** -> Blocked (`allow list` requires `resource.data.teacherUid == request.auth.uid`).
3. **Parent attempting `get` on unlinked child `/children/{otherChildId}`** -> Blocked (`isCaregiverFor(childId)` fails).
4. **Parent attempting to read private teacher note `/observations/{obsId}` (`sharedWithFamily: false`)** -> Blocked (`resource.data.sharedWithFamily == true` enforced).
5. **Parent attempting to forge `/caregiverLinks/{myUid}_{targetChildId}` without a valid pairing code** -> Blocked (`exists(/databases/$(database)/documents/pairingCodes/$(code))` + `revoked == false` + `expiresAt > request.time` + matching `childId`/`teacherUid`).
6. **Parent attempting to redeem an expired or revoked pairing code** -> Blocked by rule checking `revoked == false` and `expiresAt > request.time`.
7. **Parent attempting `list` on `/pairingCodes` to scrape codes** -> Blocked (`allow list` restricted to `resource.data.teacherUid == request.auth.uid`).
8. **Parent attempting to impersonate teacher in `/messages` (`senderRole: "teacher"`)** -> Blocked (`senderRole == "family"` required for caregiver writes).
9. **Parent attempting to create/delete `/assignments` or `/observations`** -> Blocked (only `teacherUid == request.auth.uid` can create/delete).
10. **Malicious user attempting to overwrite `teacherUid` on an existing child/assignment** -> Blocked (immutability checks on `teacherUid` and `childId`).
11. **Oversized payload DoS (`content` 1MB string or 500 events)** -> Blocked by explicit `.size()` ceilings on all strings and lists.
12. **User attempting to self-escalate or read another user's `/users/{otherUid}`** -> Blocked (`isOwner(userId)` + `role in ['teacher', 'parent']`).
