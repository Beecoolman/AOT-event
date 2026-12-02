# 01 — Admin login replaces API key with rejection reason and audit

**What to build:** An Admin User can bootstrap (when none exist), log in with a role, and review pending Claims without any shared API key. Rejecting a Claim requires a reason. Every review write is recorded as an Audit Log Entry. `ADMIN_API_KEY` is removed from the product entirely.

**Blocked by:** None — can start immediately.

**Status:** done

- [x] First Admin User can be created via one-time env bootstrap when the system has zero Admin Users
- [x] Admin Users can log in; session gates Admin review actions by role (Staff and Admin can review pending Claims; Viewer cannot)
- [x] No `ADMIN_API_KEY` auth path, env var, or docs remain for day-to-day Admin access
- [x] Rejecting a pending Claim requires a non-empty rejection reason stored on the Claim
- [x] Verifying a pending Claim still awards Campaign Rights per current rules (default one right)
- [x] Each successful verify/reject appends an Audit Log Entry (who, what, when, reason when applicable)
- [x] Service-level tests cover login-gated review, reject-without-reason failure, and absence of API-key auth

## Comments

- Implemented 2026-07-30: session cookie auth, `/admin/login` + `/admin/review`, Prisma AdminUser + AuditLog + Claim.rejectionReason.
- Reviewer revise applied: ADR-0002 login wording, atomic `reviewWithAudit` (Prisma transaction), bootstrap unique-race handling.
- Advisor follow-up: bootstrap only when submitted login matches bootstrap env credentials (not on arbitrary failed logins).
