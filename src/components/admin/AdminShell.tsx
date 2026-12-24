"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { can, type AdminCapability } from "@/domain/admin";
import type { AdminRole } from "@/domain/types";

export type AdminMe = { id: string; email: string; role: AdminRole };

type AdminSessionState = {
  me: AdminMe | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AdminSessionContext = createContext<AdminSessionState | null>(null);

export function useAdminSession() {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) throw new Error("useAdminSession requires AdminShell");
  return ctx;
}

type NavItem = {
  href: string;
  label: string;
  capability?: AdminCapability;
  group: "ops" | "admin";
};

const NAV: NavItem[] = [
  { href: "/admin", label: "ภาพรวม", group: "ops" },
  { href: "/admin/claims", label: "Claim", capability: "viewOps", group: "ops" },
  { href: "/admin/participants", label: "ผู้เข้าร่วม", capability: "viewOps", group: "ops" },
  { href: "/admin/coupons", label: "Lucky Draw Coupon", capability: "viewOps", group: "ops" },
  { href: "/admin/rewards", label: "Instant Reward", capability: "viewOps", group: "ops" },
  { href: "/admin/exports", label: "ส่งออกข้อมูล", capability: "exportReports", group: "admin" },
  { href: "/admin/audit", label: "Audit Log", capability: "viewAuditLog", group: "admin" },
  { href: "/admin/users", label: "ผู้ใช้ Admin", capability: "manageAdminUsers", group: "admin" },
];

function navActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<AdminMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/me");
    if (response.status === 401) {
      setMe(null);
      router.replace("/admin/login");
      return;
    }
    if (!response.ok) {
      setMe(null);
      return;
    }
    const data = (await response.json()) as AdminMe;
    setMe(data);
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }, [router]);

  const value = useMemo(
    () => ({ me, loading, refresh, logout }),
    [me, loading, refresh, logout],
  );

  const visibleNav = useMemo(() => {
    if (!me) return [];
    return NAV.filter((item) => !item.capability || can(me.role, item.capability));
  }, [me]);

  const ops = visibleNav.filter((item) => item.group === "ops");
  const admin = visibleNav.filter((item) => item.group === "admin");

  if (loading) {
    return (
      <div className="admin-shell-loading" aria-busy="true" aria-label="กำลังโหลด Admin">
        <div className="admin-shell-loading-rail" />
        <div className="admin-shell-loading-main">
          <div className="admin-skeleton" style={{ width: 160, height: 22, marginBottom: 18 }} />
          <div className="admin-skeleton" style={{ width: "100%", height: 88 }} />
        </div>
      </div>
    );
  }

  if (!me) return null;

  return (
    <AdminSessionContext.Provider value={value}>
      <div className="admin-app">
        <aside className="admin-sidebar" aria-label="เมนู Admin">
          <div className="admin-sidebar-brand">AOT Admin</div>
          <button
            type="button"
            className="admin-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="admin-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "ปิดเมนู" : "เมนู"}
          </button>
          <nav id="admin-nav" className="admin-nav" data-open={menuOpen} onClick={() => setMenuOpen(false)}>
            {ops.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="admin-nav-link"
                aria-current={navActive(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            {admin.length > 0 ? <div className="admin-nav-section">Admin</div> : null}
            {admin.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="admin-nav-link"
                aria-current={navActive(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <div className="admin-nav-account">
              <span>
                {me.role} · {me.email}
              </span>
              <button type="button" onClick={logout}>
                ออกจากระบบ
              </button>
            </div>
          </nav>
        </aside>
        <div className="admin-main-column">
          <header className="admin-topbar">
            <div />
            <div className="admin-topbar-meta">
              <span className="admin-role-chip">{me.role}</span>
              <span className="admin-topbar-email">{me.email}</span>
              <button type="button" className="admin-topbar-logout" onClick={logout}>
                ออกจากระบบ
              </button>
            </div>
          </header>
          <div className="admin-content">{children}</div>
        </div>
      </div>
    </AdminSessionContext.Provider>
  );
}
