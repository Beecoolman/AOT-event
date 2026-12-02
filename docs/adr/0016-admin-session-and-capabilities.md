# 0016. Admin session and capability modules

Admin authentication crosses one session module interface: `issueAdminSession`, `clearAdminSession`, and `requireAdminSession` (cookie id-only token; role always reloaded from the Admin User repository; no Prisma factory fallback). Authorization uses an Admin Capability matrix (`can` / `capabilitiesFor`) aligned with ADR-0011 so UI and review paths do not compare raw role strings. Bootstrap credentials are injected into login rather than read only from inside the authenticate path’s core logic at call sites that need env.
