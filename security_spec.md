# GEN DESIGNS — Firestore Security Specification

## 1. Data Invariants

1. **Admin-Only Mutations**: Only an authenticated user with `email_verified == true` who is either the bootstrapped studio owner (`graphic7777designer@gmail.com`) or listed in `/admins/{uid}` may create, update, or delete any project, media asset, admin record, or activity log.
2. **Draft & Private Data Isolation**: Public visitors (unauthenticated or non-admin signed-in users) can ONLY read or list `/projects/{projectId}` when `status == 'published'` OR `(status == 'scheduled' && scheduledAt <= request.time)`. Drafts and future-scheduled projects are strictly denied.
3. **Subcollection Master Gate**: A `/projects/{projectId}/media/{mediaId}` asset is readable publicly ONLY when its parent `/projects/{projectId}` exists and is publicly visible (`status == 'published'` or scheduled past `request.time`).
4. **Private Media Library & Audit Logs**: `/mediaLibrary`, `/admins`, and `/activityLogs` contain operational metadata/PII and are strictly locked to verified admins only.
5. **Immutable Provenance**: `ownerId` and `createdAt` must equal `request.auth.uid` and `request.time` on creation and may never be altered on update.
6. **Strict Schema & Size Bounds**: Every string, array, enum, URL scheme (`https://`, `http://`, or `/` local asset path), and MIME type is validated server-side against `firebase-blueprint.json`. No shadow/ghost fields are allowed.
7. **Immutable Activity History**: `/activityLogs` entries are append-only by admins; updates and deletes are denied.

## 2. Adversarial Test Payloads ("Dirty Dozen")

1. **Unauthenticated Draft Read**: Anonymous visitor runs `getDoc('/projects/draft-1')` where `status == 'draft'` -> **DENY**
2. **Unauthenticated Future-Scheduled List**: Anonymous visitor queries `/projects` with `status == 'scheduled'` where `scheduledAt > now` -> **DENY**
3. **Unauthenticated Project Create**: Anonymous caller writes to `/projects/hack1` -> **DENY**
4. **Email Spoof Attack**: Signed-in non-admin user with `email == 'graphic7777designer@gmail.com'` and `email_verified == false` attempts create on `/projects/p1` -> **DENY**
5. **Privilege Escalation (Self-Admin)**: Random signed-in Google user creates `/admins/{theirUid}` with `role: 'owner'` -> **DENY**
6. **Shadow Field Injection**: Valid admin sends `create` on `/projects/p2` with extra field `isAdminBypass: true` -> **DENY**
7. **Invalid Category Enum**: Valid admin sends `category: 'RandomInvalidCategory'` -> **DENY**
8. **XSS URL Scheme**: Valid admin sets `thumbnailUrl: 'javascript:alert(1)'` on `/projects/p3` -> **DENY**
9. **ID Poisoning**: Valid admin attempts `create` on `/projects/` with a 200-char ID or invalid characters (`../bad`) -> **DENY**
10. **Immutable Owner Tampering**: Valid admin updates `/projects/p1` attempting to change `ownerId` or `createdAt` -> **DENY**
11. **Media Library Scraping**: Non-admin authenticated user attempts `list` on `/mediaLibrary` -> **DENY**
12. **Activity Log Tampering**: Valid admin attempts `update` or `delete` on `/activityLogs/log1` -> **DENY**
