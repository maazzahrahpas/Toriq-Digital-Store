# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Unmatched paths are denied by default (`match /{document=**} { allow read, write: if false; }`).
2. Only verified admins (`ma.azzahrahpas@gmail.com` with `email_verified == true` or UID in `/admins/{uid}` with `email_verified == true`) can create, update, or delete catalog/store configuration (`products`, `portfolio`, `faqs`, `reviews`, `coupons`, `store/*`, `audit_logs/*`, `admins/*`).
3. Draft products (`status == 'draft'`) are never readable or listable by non-admin visitors.
4. Customer PII (`customerEmail`, `customerWhatsapp`, `customerName`) in `/orders/{orderId}` is strictly isolated to `isAdmin()` for both `get` and `list`.
5. Non-admin buyers can only create new orders in `Menunggu Pembayaran` status and read/mirror non-PII status in `/order_status/{orderNumber}` (`list` disabled for non-admins).
6. All document IDs are validated via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string and array has bounded `.size()` checks.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/products/prod-hack` (`create`/`update`/`delete`).
2. Unverified email admin spoof (`email: 'ma.azzahrahpas@gmail.com', email_verified: false`) writing to `/store/settings`.
3. Non-admin user listing `/products` without filtering drafts (`status == 'draft'`).
4. Non-admin `get` or `list` on `/orders/{orderId}` attempting to harvest customer PII.
5. Non-admin `list` on `/order_status` attempting to enumerate all order numbers.
6. Buyer creating `/orders/{orderId}` directly with `paymentStatus: 'Pembayaran Terverifikasi'` to bypass payment verification.
7. Buyer updating `/order_status/{orderNumber}` directly to `Pembayaran Terverifikasi` or changing `totalAmount`.
8. Oversized document ID (`> 128` chars or containing `/` / special characters) on any single-document write.
9. Shadow-field injection (`{ ...validProduct, isAdmin: true }`) blocked by `keys().hasOnly(...)`.
10. Invalid type poisoning (`price: "free"` or `title` > 300 chars) on `/products/{id}`.
11. Unbounded array poisoning (`features` with > 30 items or non-string first element).
12. Non-admin adding themselves to `/admins/{uid}` for privilege escalation.
