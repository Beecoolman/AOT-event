# 0013. First Admin User via one-time env bootstrap

When the system has zero Admin Users, a single bootstrap Admin (role Admin) may be created from `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` only when a login attempt submits those exact credentials (email normalized). There is no public Admin signup. After at least one Admin User exists, bootstrap credentials are ignored for account creation. Day-to-day Admin access remains login-only (ADR-0012).
