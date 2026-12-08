# Security Specification — Emergency Team (فريق الطوارئ)

## 1. Master Source of Truth & Relationship Mapping
- **Team Owner (Bootstrap Admin)**: `request.auth.token.email == "konozluxor@gmail.com" && request.auth.token.email_verified == true` OR `groupConfig/main.data.ownerId == request.auth.uid` OR `groupMembers/{uid}.data.role == "owner"`.
- **Manager**: `isOwner()` OR `groupMembers/{uid}.data.role == "admin"` (at most one assistant appointed by the owner).
- **Approved Team Member**: `isOwner()` OR `exists(/databases/$(database)/documents/groupMembers/$(request.auth.uid))`.
- **Closed Group Invariant**: Joining requires both (a) verifying the SHA-256 hash capability document in `joinCodeHashes/{sha256}` (without reading `configSecrets/team`), and (b) explicit approval by a Manager writing `groupMembers/{applicantUid}` with `role: "member"`.
- **PII Split Collection Invariant**: Operational profile (`members/{uid}`) holds only `name, status, memberNo, photo, lat, lng, removed`. Sensitive PII (`phone, whatsapp, email, birthdate, address`) is isolated in `memberContacts/{uid}` and readable ONLY by the owner of that record or a Manager.
- **DM Subcollection Master Gate**: `dmChannels/{channelId}/messages/{msgId}` enforces `get()` on `dmChannels/{channelId}` verifying `request.auth.uid` is `participantA` or `participantB` AND is an active team member.
- **Temporal Integrity**: All `createdAt`, `updatedAt`, and action timestamps (`at`) MUST equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. **Privilege Escalation (Self-Assigned Owner/Admin on Registration)**:
   - Collection: `groupMembers/attacker_uid`
   - Payload: `{ "userId": "attacker_uid", "groupId": "key:main", "role": "owner", "createdAt": "<request.time>", "updatedAt": "<request.time>" }`
   - Expected: `PERMISSION_DENIED` (non-owner cannot create `'owner'` or `'admin'` membership, nor add themselves to `groupMembers`).

2. **Shadow / Ghost Field Injection (Pillar 2 + Red Team)**:
   - Collection: `alerts/alert_bad_1`
   - Payload: `{ "groupId": "key:main", "kind": "sos", "type": "medical", "text": "help", "byId": "member_1", "byName": "Ali", "status": "active", "isVerified": true, "createdAt": "<request.time>", "updatedAt": "<request.time>" }`
   - Expected: `PERMISSION_DENIED` (`hasOnly` rejects unknown ghost field `isVerified`).

3. **Email Spoofing Without `email_verified` (Red Team Email Spoofing Test)**:
   - Actor: Auth token `{ email: "konozluxor@gmail.com", email_verified: false }`
   - Collection: `groupConfig/main`
   - Expected: `PERMISSION_DENIED` (`isOwner()` mandates `request.auth.token.email_verified == true`).

4. **PII Blanket Read by Non-Manager Member (Pillar 6)**:
   - Actor: Regular member `member_1`
   - Operation: `get /memberContacts/member_2`
   - Expected: `PERMISSION_DENIED` (only `member_2` or `isManager()` may read `memberContacts/member_2`).

5. **Join Secret Read by Applicant / Regular Member**:
   - Actor: Applicant `outsider_1` or regular member `member_1`
   - Operation: `get /configSecrets/team` or `list /joinCodeHashes`
   - Expected: `PERMISSION_DENIED` (`configSecrets` is manager-only; `joinCodeHashes` disallows `list`).

6. **Path ID Poisoning (Pillar 3)**:
   - Actor: Regular member `member_1`
   - Operation: `setDoc /alerts/<150-char-invalid-id-with-slashes-or-$>`
   - Expected: `PERMISSION_DENIED` (`isValidId` limits IDs to `<= 128` chars matching `^[a-zA-Z0-9_\-]+$`).

7. **Identity Spoofing on Alert / Message Creation**:
   - Actor: Regular member `member_1`
   - Collection: `messages/msg_spoof`
   - Payload: `{ "groupId": "key:main", "kind": "text", "text": "fake", "byId": "owner_uid", "byName": "Owner", "createdAt": "<request.time>", "updatedAt": "<request.time>" }`
   - Expected: `PERMISSION_DENIED` (`byId == request.auth.uid` enforced).

8. **Member Self-Restoring `removed: false` or Modifying `memberNo` Wait — Self `removed` Escalation (Pillar 4 Tiered Update)**:
   - Actor: Removed member `member_1`
   - Operation: `update /members/member_1` with `{ "removed": false, "updatedAt": "<request.time>" }`
   - Expected: `PERMISSION_DENIED` (only `isManager()` may modify `removed`).

9. **Terminal State Re-opening on Cleared Disaster (Phase 4 Rule 6)**:
   - Actor: Regular member `member_1`
   - Operation: `update /disasters/d1` (where existing `status == "cleared"`) with `{ "status": "active", "updatedAt": "<request.time>" }`
   - Expected: `PERMISSION_DENIED` (existing status must be `'active'` and transition only to `'cleared'`).

10. **Array Overflow / Resource Exhaustion on Alert Photos (Pillar 5)**:
    - Actor: Regular member `member_1`
    - Collection: `alerts/alert_4photos`
    - Payload: `photos: ["a", "b", "c", "d"]` (4 photos > max 3) or oversized string `text` > 1000 chars.
    - Expected: `PERMISSION_DENIED`.

11. **Temporal Forgery (Client-Backdated `createdAt`)**:
    - Actor: Regular member `member_1`
    - Collection: `alerts/alert_backdated`
    - Payload: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
    - Expected: `PERMISSION_DENIED` (`createdAt == request.time`).

12. **Unauthorized Custom Radio Wave Transmission & Unfiltered Query Scraping (Pillar 8)**:
    - Actor: Regular member `member_1` not in `wirelessCustom`
    - Operation A: `create /wirelessMessages/wmsg_1` with `wave: "custom"`
    - Operation B: `list /missionIdeas` without `where("userId", "==", "member_1")`
    - Expected: `PERMISSION_DENIED` on both.
