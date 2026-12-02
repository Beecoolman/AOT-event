# 09 — Admin User management (create and change roles)

**What to build:** An Admin can create other Admin Users and change their roles (Viewer / Staff / Admin). There is no public Admin signup. Bootstrap remains the only path when zero Admin Users exist.

**Blocked by:** 01 — Admin login replaces API key with rejection reason and audit

**Status:** ready-for-agent

- [ ] Admin can create Admin Users with an initial role
- [ ] Admin can change an Admin User’s role among Viewer, Staff, and Admin
- [ ] Staff and Viewer cannot manage Admin Users
- [ ] No public self-registration for Admin Users
- [ ] Management actions append Audit Log Entries
- [ ] Service-level tests cover create, role change, and role gates
