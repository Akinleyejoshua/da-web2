# Security Specification for Lumina BI

## Data Invariants
1. A Project must have a valid `ownerId` matching the creator's UID.
2. Only the owner can write (create/update/delete) a Project.
3. Projects can be read by their owner.
4. Shares can be created by the project owner.
5. Shares can be read by anyone (publicly accessible dashboards).
6. A Share must point to a valid Project ID.

## The "Dirty Dozen" Payloads
1. Attempt to create a project with someone else's `ownerId`.
2. Attempt to update a project's `ownerId`.
3. Attempt to read a project without being authenticated as the owner.
4. Attempt to update a project without being authenticated as the owner.
5. Attempt to delete a project without being authenticated as the owner.
6. Attempt to create a project with a 2MB JSON object (resource exhaustion).
7. Attempt to inject scripts into the project name.
8. Attempt to create a share for a project the user doesn't own.
9. Attempt to update a share (shares should be immutable after creation).
10. Attempt to delete a share without being the project owner.
11. Attempt to create a project with a non-string `name`.
12. Attempt to create a project with no `canvas` object.

## Test Runner (Simplified for documentation)
Verification in `firestore.rules.test.ts` ensures:
- `ownerId` matches `request.auth.uid`.
- `updatedAt` is `request.time`.
- `name.size() < 256`.
- `read` on `/shares/` is allowed for anyone.
- `read` on `/projects/` is allowed ONLY for the owner.
