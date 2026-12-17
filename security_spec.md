# Security Specification — Floor Meeting Room Reservation

## 1. Data Invariants
1. **Single Floor Room Scope**: All reservations and slot locks belong exclusively to `roomId == "floor-main"`.
2. **Identity Integrity**: Every created `Reservation` and `SlotLock` must have `ownerId == request.auth.uid`, and the caller must have a verified email (`request.auth.token.email_verified == true`).
3. **Immutable Ownership & Creation Time**: `ownerId`, `roomId`, and `createdAt` can never be mutated on update.
4. **Atomic Double-Booking Prevention**: Every 30-minute block of a reservation must have a corresponding `slotLocks/{YYYY-MM-DD_HHMM}` document created atomically in the same batch as the `Reservation` document (`existsAfter` check). Because `slotLocks` forbid `update`, two overlapping bookings can never occupy the same slot ID.
5. **PII Isolation**: No user email addresses, phone numbers, or private account data are stored in `reservations` or `slotLocks`.
6. **Time Boundary Enforcement**: `startMinutes` and `endMinutes` must be multiples of 30 within `[480, 1200]` (`08:00`–`20:00`), with `endMinutes > startMinutes`, and `slotIds.size()` must equal `(endMinutes - startMinutes) / 30`.

## 2. The "Dirty Dozen" Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Write**: Creating a reservation with `request.auth == null`.
2. **Unverified Email Write**: Creating a reservation with `email_verified == false`.
3. **Identity Spoofing**: Creating a reservation with `ownerId` set to another user's UID.
4. **Shadow Field Injection**: Creating a reservation with an extra `isAdmin: true` or `approved: true` field.
5. **ID Poisoning**: Creating a reservation with a 1500-character document ID or `/` characters.
6. **Resource Exhaustion (1MB String)**: Creating a reservation with a 100,000-character `title` or `notes`.
7. **Invalid Time Range**: Creating a reservation with `endMinutes <= startMinutes` or non-30-minute increment (`startMinutes: 545`).
8. **Slot-Count Mismatch**: Creating a 2-hour reservation (`end - start = 120`) with `slotIds: ["2026-12-17_0900"]` (only 1 slot lock).
9. **Orphan SlotLock**: Creating a `slotLocks` document pointing to a non-existent `reservationId`.
10. **Double-Booking Overwrite**: Attempting to `set`/`update` an existing `slotLocks/{lockId}` document owned by another user.
11. **Unauthorized Modification**: Updating or deleting another user's reservation when not an admin.
12. **Timestamp Tampering**: Setting `createdAt` or `updatedAt` to a past/future client timestamp instead of `request.time`.
