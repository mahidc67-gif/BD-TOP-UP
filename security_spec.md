# Security Spec — BD Top up

## 1. Data Invariants
1. Every customer profile (`users/{userId}`) belongs strictly to `request.auth.uid == userId`, starts with `balance == 0`, and PII (`email`, `balance`) is readable only by the owner or verified admin.
2. Customers cannot inflate their own `balance`. Non-admin updates to `users/{userId}` can only reduce `balance` (for Wallet Pay) or update `displayName`/`photoURL`.
3. Every newly created order (`orders/{orderId}`) MUST have `userId == request.auth.uid` and `status == 'Processing'`. Only a verified admin can transition an order from `Processing` to `Completed` or `Cancelled`.
4. Every public feed item (`public_orders/{orderId}`) contains NO PII (no email, phone, UID, or trxId) and MUST be created atomically alongside a matching `orders/{orderId}` (`existsAfter`).
5. Every deposit request (`deposits/{depositId}`) MUST start with `status == 'Processing'`, `amount >= 10`, `gateway in ['bkash', 'nagad']`, and non-empty `trxId`. Only a verified admin can mark it `Approved` or `Rejected`.
6. Voucher codes (`codes/{codeId}`) can ONLY be created by a verified admin and read only by the owning customer (`resource.data.userId == request.auth.uid`) or admin.
7. All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`.
8. Document IDs MUST match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
9. Once an order reaches `Completed`/`Cancelled` or a deposit reaches `Approved`/`Rejected`, non-admins cannot mutate it.

## 2. Dirty Dozen Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Self-Balance Inflation (Create)**: `{ uid: "u1", displayName: "A", email: "a@x.com", photoURL: "", balance: 99999, createdAt: NOW, updatedAt: NOW }`
2. **Self-Balance Inflation (Update)**: `{ balance: 50000, updatedAt: NOW }` by non-admin owner.
3. **Order Status Bypass**: Creating `orders/o1` with `status: "Completed"`.
4. **Cross-User Order Spoofing**: Creating `orders/o2` with `userId: "victimUid"`.
5. **Shadow Field Injection**: Creating `orders/o3` with extra ghost field `isVerified: true`.
6. **Negative Price Exploit**: Creating `orders/o4` with `price: -100`.
7. **Orphan Public Order**: Creating `public_orders/orphan` without creating matching `orders/orphan`.
8. **Fake Deposit Approval**: Creating `deposits/d1` with `status: "Approved"`.
9. **Unsupported Gateway**: Creating `deposits/d2` with `gateway: "rocket"`.
10. **Fake Voucher Code Minting**: Non-admin creating `codes/c1`.
11. **Unverified Admin Email Spoof**: Request with `email: "mahidc67@gmail.com"` and `email_verified: false` reading another user's `orders`.
12. **Client Timestamp Forgery / ID Poisoning**: Creating `orders/` with 200-char ID or forged `createdAt`.
