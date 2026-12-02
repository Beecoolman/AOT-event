# 0012. Admin auth is login-only; remove API key

Admin access uses logged-in Admin Users with roles only. The shared `ADMIN_API_KEY` bearer path is removed from the codebase entirely (no dual auth, no temporary key escape hatch). Bootstrap of the first Admin User is handled outside that key (see follow-on decision on seed/bootstrap).
