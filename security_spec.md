# Firestore Security Specification – Orion Tết Đong Đầy Yêu Thương 2027

## 1. Data Invariants
1. **Role-Based Admin Access (`admins/{adminEmail}`)**:
   - Normalized lowercase email acts as the document ID (`admins/<email>`).
   - Bootstrapped Bosses (`ngominhthuanbg1612007@gmail.com` and `taikhoanphubg9@gmail.com` with `email_verified == true`) and any verified account with `admins/<email>.role == 'boss'` satisfy `isBoss()`.
   - Verified accounts with `admins/<email>.role == 'moderator'` satisfy `isModerator()`.
   - Only `isBoss()` can list, add, edit roles, or delete documents in `admins`. Self-registration is denied.
2. **Catalog Scope (`combos`, `products`)**:
   - Publicly readable.
   - `isBoss()` has full create/update/delete access.
   - `isModerator()` is strictly limited to `update` modifying ONLY `price`, `image`, `imageStatus`, `imageNote`, `updatedAt` (on `products`) and `price`, `image`, `updatedAt` (on `combos`). Moderators cannot delete, create, or change names, descriptions, or categories.
3. **Customer COD Orders (`orders/{orderId}`)**:
   - Strict PII protection (`shippingInfo.phone`, `shippingInfo.address`, `userEmail`).
   - Creating an order requires authentication (`isSignedIn()`), `incoming().userId == request.auth.uid`, `status == 'pending'`, `paymentMethod == 'COD'`, bounded `items` (`1..50`), and server-time timestamps (`request.time`).
   - Customers can `get` and `list` ONLY their own orders (`resource.data.userId == request.auth.uid`). Cross-user reads are denied.
   - Only `isBoss()` can list all orders and transition `status` (`pending | confirmed | shipped | done`). Moderators and customers cannot mutate order statuses.
4. **Immutable Audit Logs (`auditLogs/{logId}`)**:
   - Only `isBoss()` can read (`get`/`list`) audit logs.
   - Verified `isBoss()` or `isModerator()` can append logs matching their own authenticated email and true role (`actorEmail.lower() == authEmail()`, `createdAt == request.time`).
   - `update` and `delete` are unconditionally denied (`if false`).
5. **Private Greetings, Gift Tokens, Cultural & Analytics**:
   - All existing invariants for `giftTokens`, `greetings`, `calligraphy`, `fortuneContent`, `campaignSettings`, `analyticsEvents`, `envelopeAnchors`, `calligraphyHistory`, `fortuneHistory` remain strictly enforced with admin ops scoped to `isBoss()`.
6. **GA4 Measurement Protocol Sync Layer (`ga4SyncState`, `ga4SyncLogs`, `visitorIdentityLinks`)**:
   - `ga4SyncState/{syncKey}` is strictly Boss-only (`isBoss()`) for read/write/delete; public and moderator access is denied.
   - `ga4SyncLogs/{logId}` is strictly Boss-only (`isBoss()`) for read/create with `createdAt == request.time`, and immutable (`update, delete: if false`).
   - `visitorIdentityLinks/{visitorId}` stores zero PII (only regex-verified `visitorId` and numeric `_ga` `client_id`), readable only by `isBoss()`.
7. **Signed-In Google User Profiles (`userProfiles/{uid}`)**:
   - Strictly isolated PII collection (`email`, `displayName`, `photoURL`, linked `visitorIds`).
   - `get` allowed only for `isBoss()` or owner (`request.auth.uid == uid`); `list` allowed only for `isBoss()`.
   - `create` and `update` require `isSignedIn() && request.auth.uid == uid`, `incoming().uid == request.auth.uid`, and `incoming().email == authEmail()` (cannot spoof another user's email or UID).

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/orders/{orderId}` bypassing sign-in.
2. Authenticated `create` on `/orders/{orderId}` setting `userId` to another user's UID or `status: 'done'` directly.
3. Authenticated customer `list` on `/orders` without filtering to `userId == request.auth.uid` (PII leak attempt).
4. Authenticated customer `update` on `/orders/{ownOrderId}` attempting to mark their own order `'done'`.
5. `isModerator()` attempting `delete` on `/products/{productId}` or `/combos/{comboId}`.
6. `isModerator()` attempting `update` on `/products/{productId}` to modify `name` or `description` (`affectedKeys` guard).
7. `isModerator()` attempting `list` or `create` on `/admins/{email}` or `list` on `/auditLogs`.
8. `isModerator()` forging an audit log with `actorRole: 'boss'` or someone else's `actorEmail`.
9. Public `create` on `/admins/{myEmail}` attempting self-promotion to `boss` or `moderator`.
10. Public `update` or `delete` on `/auditLogs/{logId}` attempting log tampering.
11. Unverified email spoofing (`email_verified: false`) matching a bootstrapped Boss email trying to read `/orders` or `/admins`.
12. Shadow update on `/orders/{orderId}` adding a ghost field (`discountBypass: true`) or exceeding `shippingInfo.address` length (`> 300`).
