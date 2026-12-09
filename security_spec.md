# Security Specification — Your Private Chef

## 1. Data Invariants
1. **Default Deny**: Every unmatched path in Firestore is explicitly denied for both reads and writes.
2. **Verified Identity**: All user writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Owner-Only Access (PII & Private Data Isolation)**:
   - `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId` (`isOwner(userId)`). Deletion is disallowed from client SDKs.
   - `/users/{userId}/savedRecipes/{recipeId}` can only be read, listed, created, updated, or deleted by `request.auth.uid == userId`, and `ownerId` inside the document must equal `request.auth.uid`.
4. **Master Gate / No Orphaned Subcollection Writes**:
   - Creating or updating `/users/{userId}/savedRecipes/{recipeId}` requires the parent `/users/{userId}` document to exist (`exists(...)`).
5. **Immutable Identity & Temporal Integrity**:
   - `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after creation.
   - `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
6. **Strict Schema & Bounds**:
   - Every document write checks `hasAll` and `hasOnly` to reject ghost/shadow fields (such as `role` or `isAdmin`).
   - Every string validates `.size()` bounds; every array validates `.size()` bounds and first-element type; every document ID matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
7. **Secure List Queries**:
   - `allow list` on `/users/{userId}/savedRecipes` explicitly evaluates `resource.data.ownerId == request.auth.uid` in addition to `isOwner(userId)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Read (`GET /users/userA`)** — `auth: null` -> Expect `PERMISSION_DENIED`.
2. **Cross-User Profile Read (`GET /users/userA`)** — `auth: userB` -> Expect `PERMISSION_DENIED`.
3. **Unverified Email Create (`CREATE /users/userA`)** — `email_verified: false` -> Expect `PERMISSION_DENIED`.
4. **Privilege Escalation / Ghost Field (`CREATE /users/userA` with `isAdmin: true`)** — blocked by `hasOnly` -> Expect `PERMISSION_DENIED`.
5. **UID Spoofing (`CREATE /users/userA` with `uid: "userB"`)** — blocked by `data.uid == request.auth.uid` -> Expect `PERMISSION_DENIED`.
6. **Timestamp Forgery (`CREATE /users/userA` with `createdAt: clientDate`)** — blocked by `createdAt == request.time` -> Expect `PERMISSION_DENIED`.
7. **ID Poisoning (`CREATE /users/userA/savedRecipes/bad id!!`)** — blocked by `isValidId` -> Expect `PERMISSION_DENIED`.
8. **Orphaned Subcollection Write (`CREATE /users/userA/savedRecipes/r1` without `/users/userA`)** — blocked by `exists(/users/userA)` -> Expect `PERMISSION_DENIED`.
9. **Oversized String Exhaustion (`CREATE /users/userA/savedRecipes/r1` with `titleEn.length > 200`)** — blocked by `.size() <= 200` -> Expect `PERMISSION_DENIED`.
10. **JSON String / Empty Ingredients Poisoning (`CREATE /users/userA/savedRecipes/r1` with `ingredients: []` or `ingredients: "json"`)** — blocked by `ingredients is list && ingredients.size() >= 1` -> Expect `PERMISSION_DENIED`.
11. **Immutable `createdAt` Mutation (`UPDATE /users/userA/savedRecipes/r1` modifying `createdAt`)** — blocked by `affectedKeys().hasOnly(...)` and `incoming().createdAt == existing().createdAt` -> Expect `PERMISSION_DENIED`.
12. **Unscoped Cross-User List Query (`LIST /users/userA/savedRecipes` as `userB`)** — blocked by `isOwner(userId) && resource.data.ownerId == request.auth.uid` -> Expect `PERMISSION_DENIED`.
