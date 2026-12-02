"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "เข้าสู่ระบบไม่สำเร็จ");
      router.replace("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-main-login">
      <div className="admin-login-panel">
        <p className="admin-login-brand">AOT Admin</p>
        <h1>เข้าสู่ระบบ</h1>
        <p className="admin-subtitle">ระบบหลังบ้านแคมเปญ</p>
        <form className="admin-form" onSubmit={onSubmit}>
          <label>
            อีเมล
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            รหัสผ่าน
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error ? (
            <div className="admin-banner admin-banner-error" role="alert">
              {error === "Invalid email or password." ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง" : error}
            </div>
          ) : null}
          <button className="admin-btn admin-btn-navy" type="submit" disabled={busy}>
            {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
          </button>
        </form>
      </div>
    </main>
  );
}
