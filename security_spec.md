# AUTOHUB Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **PII Isolation**: Customer profiles (`users/{userId}`), saved addresses (`users/{userId}/addresses/{addressId}`), shopping carts (`users/{userId}/cart/{productId}`), orders (`orders/{orderId}`), and contact enquiries (`contactMessages/{messageId}`) are readable ONLY by the resource owner or a verified administrator.
2. **Admin Privilege Separation**: Ordinary customers cannot create, modify, or delete `admins/{adminId}`, `products/{productId}` (except atomic stock decrement tied to a valid order creation), `categories`, `brands`, `vehicles`, `coupons`, or `banners`.
3. **Server-Verified Admin Identity**: `isAdmin()` verifies either an entry in `/admins/$(request.auth.uid)` OR the runtime bootstrapped admin email (`25ata04008@gpcet.ac.in`) with `request.auth.token.email_verified == true`.
4. **Atomic Stock Integrity**: Customers cannot tamper with product pricing or metadata; stock decrements by non-admins are strictly gated by `existsAfter` and `getAfter` verifying a matching order created by `request.auth.uid` in the same atomic batch.
5. **Temporal Integrity & Immutability**: All `createdAt` and `updatedAt` timestamps must match `request.time`. Ownership keys (`userId`, `uid`) and `createdAt` are immutable after creation.
6. **Terminal State Locking**: Orders in `'Delivered'` or `'Cancelled'` status cannot be mutated by non-admin users.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Role Escalation (`users/{uid}`)**: `{ "uid": "attacker", "displayName": "A", "email": "a@b.com", "role": "admin", "isAdmin": true }` -> Blocked by `hasOnly` key whitelist.
2. **Unverified Email Admin Spoof**: Token with `email: "25ata04008@gpcet.ac.in"`, `email_verified: false` -> Blocked by `email_verified == true`.
3. **Cross-User Order Read (`orders/{id}`)**: Authenticated user B tries `get(/orders/userAOrder)` or `list` without `userId == auth.uid` -> Blocked by `resource.data.userId == request.auth.uid`.
4. **Order Price/Status Tampering on Create**: User creates order with `status: "Delivered"` or `paymentStatus: "paid"` directly -> Blocked by `incoming().status == 'Order Placed'`.
5. **Post-Delivery Order Cancellation**: Customer updates `orders/{id}` where `existing().status == 'Delivered'` to `'Cancelled'` -> Blocked by terminal state lock.
6. **Unlinked Stock Drain (`products/{id}`)**: Customer updates `products/p1` `stock` without a valid `writeBatch` creating `/orders/{lastOrderId}` -> Blocked by `existsAfter` + `getAfter`.
7. **Product Price Tampering**: Customer updates `products/p1` `price: 1` -> Blocked by `affectedKeys().hasOnly(['stock', 'lastOrderId', 'updatedAt'])`.
8. **ID Poisoning (Resource Exhaustion)**: Write to `/products/<2000-char-id>` -> Blocked by `isValidId()` regex and 128-char limit.
9. **Client Timestamp Spoofing**: Order creation with `createdAt: "2020-01-01T00:00:00Z"` -> Blocked by `incoming().createdAt == request.time`.
10. **PII Directory Scraping**: Signed-in user runs `list` on `/users` or `/contactMessages` -> Blocked (`allow list: if isAdmin()` on `/users`, and `userId == request.auth.uid` on `/contactMessages`).
11. **Orphan Review Creation**: User creates review for non-existent `productId: "fake-part-999"` -> Blocked by `exists(/products/$(incoming().productId))`.
12. **Cart Spoofing**: User A writes to `/users/userB/cart/p1` -> Blocked by `isOwner(userId)` Master Gate.
