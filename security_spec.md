# Security Specification & Threat Model — ROBUX BD

## 1. Data Invariants
1. **Role Integrity**: No user may self-assign `role: "admin"` or set `isBlocked: false` on update. Only the bootstrapped admin (`dnshow53@gmail.com` with `email_verified == true`) or an existing verified non-blocked admin may alter roles or block flags.
2. **Order Ownership & Status Gate**: An order may only be created by a verified, non-blocked authenticated user for their own `userId`. Initial `status` MUST be `"Pending"`, `adminNotes` MUST be `""`, and every referenced product ID in `items[0]` must exist in `/products`. Customers may never set `status` to `"Paid"`, `"Processing"`, or `"Completed"`.
3. **Payment Verification Gate**: A payment submission may only be created by the verified owner of the referenced `/orders/{orderId}` document, with initial `status: "pending"` and `adminNote: ""`. Only an admin may transition payment status to `"verified"` or `"rejected"`.
4. **Catalog & Settings Immutability for Customers**: Customers and unauthenticated visitors can only read active products (`isActive == true`), active coupons (`isActive == true`), and public storefront settings; they can never create, modify, or delete products, coupons, or website settings.
5. **PII & Private Record Isolation**: User profiles, orders, payments, and notifications are strictly isolated to the owning `userId` or verified admins. Blanket `allow list: if isSignedIn()` is prohibited.
6. **Temporal & Volumetric Bounds**: All `createdAt`/`updatedAt` timestamps must equal `request.time`. Every string field has strict `.size()` bounds and IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Malicious Payloads
1. **Self-Privilege Escalation on Signup**: `POST /users/{uid}` with `{ role: "admin", isBlocked: false }` by a non-admin email -> **REJECTED**.
2. **Role Escalation on Profile Update**: `PATCH /users/{uid}` changing `role` from `"customer"` to `"admin"` -> **REJECTED**.
3. **Unblock Self Attack**: `PATCH /users/{uid}` changing `isBlocked` from `true` to `false` by blocked user -> **REJECTED**.
4. **Email Spoof Attack**: Token with `email: "dnshow53@gmail.com"` and `email_verified: false` attempting admin write -> **REJECTED**.
5. **Shadow Ghost Field Injection**: `POST /orders/{id}` including `{ ...validOrder, isAdminApproved: true }` -> **REJECTED** (`hasOnly` check).
6. **Order Status Shortcut**: Customer `PATCH /orders/{id}` setting `status: "Completed"` or `paymentStatus: "verified"` -> **REJECTED**.
7. **Orphaned Payment Submission**: `POST /payments/{id}` referencing a non-existent `orderId` or another user's `orderId` -> **REJECTED**.
8. **Self-Verified Payment Attack**: Customer `POST /payments/{id}` with `status: "verified"` -> **REJECTED**.
9. **Price Tampering on Product**: Non-admin `PATCH /products/{id}` setting `discountPrice: 1` -> **REJECTED**.
10. **Cross-User Order Scraping**: `GET /orders/{otherUserOrderId}` or `LIST /orders` without `userId == request.auth.uid` filter -> **REJECTED**.
11. **Path Variable ID Poisoning**: `POST /orders/bad..id$%20` or 2KB document ID -> **REJECTED** (`isValidId`).
12. **Client Timestamp Forgery**: `POST /orders/{id}` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> **REJECTED**.
