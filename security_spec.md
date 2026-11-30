# Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every collection or path not explicitly matched is denied for all reads and writes.
2. **Verified Owner Identity**: Admin privileges are strictly granted only when `request.auth != null && request.auth.token.email_verified == true` and the email matches the verified portfolio owner (`info.iamabubakkar@gmail.com` or `iamabubakkarr@gmail.com`). Unverified emails and client claims are rejected.
3. **Portfolio Single-Document Integrity (`/portfolio/main`)**: Only document ID `main` is accessible. Public visitors may `get` it; `list` and `delete` are forbidden; only the verified owner may `create` or `update` with strictly validated keys, bounded arrays, and `updatedAt == request.time`.
4. **Review Moderation Integrity (`/reviews/{reviewId}`)**:
   - Visitors may create reviews only with `approved == false`, `createdAt == request.time`, valid ID (`^[a-zA-Z0-9_\-]+$`), exact allowed keys (no shadow fields), rating integer `1..5`, bounded strings, and safe raster/HTTPS avatar URLs.
   - Public `get` and `list` are strictly enforced by `resource.data.approved == true` (pending reviews are never readable or scrapable by visitors).
   - Only the verified owner may update `approved` (`affectedKeys().hasOnly(['approved'])`) while keeping `createdAt` immutable, or delete reviews.
5. **Contact Message PII Isolation (`/messages/{messageId}`)**:
   - Contains visitor email (PII). `get`, `list`, `update`, and `delete` are strictly restricted to the verified owner.
   - Public creation enforces `read == false`, `starred == false`, `createdAt == request.time`, valid email pattern, exact keys, and bounded strings.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Approved Review Injection**: Visitor creates `/reviews/rev-1` with `approved: true` -> MUST FAIL.
2. **Shadow Field Injection on Review**: Visitor creates `/reviews/rev-2` with extra key `isAdmin: true` -> MUST FAIL.
3. **SVG/XSS Avatar Injection**: Visitor creates `/reviews/rev-3` with `avatarUrl: "data:image/svg+xml;base64,PHN2Zz4="` -> MUST FAIL.
4. **Forged Review Timestamp**: Visitor creates `/reviews/rev-4` with client-supplied `createdAt` != `request.time` -> MUST FAIL.
5. **Poisoned Review Document ID**: Visitor creates `/reviews/../../bad$id` (invalid chars or >128 chars) -> MUST FAIL.
6. **Public Scraping of Pending Reviews**: Unauthenticated user runs `list` on `/reviews` without `approved == true` -> MUST FAIL.
7. **Unauthorized Review Approval**: Non-admin authenticated user attempts `update` on `/reviews/rev-1` setting `approved: true` -> MUST FAIL.
8. **Public PII Read on Messages**: Unauthenticated or non-admin user attempts `get` or `list` on `/messages` -> MUST FAIL.
9. **Spoofed Unverified Admin Email**: Authenticated user with `email: "info.iamabubakkar@gmail.com"` and `email_verified: false` attempts to read `/messages` -> MUST FAIL.
10. **Message Pre-Read / Shadow Field Injection**: Visitor creates `/messages/msg-1` with `read: true` or extra key `priority: "high"` -> MUST FAIL.
11. **Oversized Message Payload (Denial of Wallet)**: Visitor creates `/messages/msg-2` with 10,000-character `message` -> MUST FAIL.
12. **Unauthorized Portfolio Overwrite / Delete**: Non-admin user attempts to `update` or `delete` `/portfolio/main`, or admin attempts to write to `/portfolio/other` -> MUST FAIL.
