"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { can } from "@/domain/admin";

type Me = { id: string; email: string; role: "Admin" | "Staff" | "Viewer" };

export function AdminReviewPage() {
  const router = useRouter();
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [decision, setDecision] = useState<"verified" | "rejected" | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/admin/me");
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const data = await response.json();
        if (!cancelled) setMe(data);
      } catch {
        if (!cancelled) router.replace("/admin/login");
      } finally {
        if (!cancelled) setLoadingMe(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (decision === "rejected") reasonRef.current?.focus();
  }, [decision]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldError("");
    setSuccess("");

    const form = new FormData(event.currentTarget);
    const claimId = String(form.get("claimId") || "").trim();
    const reason = String(form.get("reason") || "").trim();

    if (!decision) {
      setFieldError("เลือกยืนยันหรือปฏิเสธ");
      return;
    }
    if (decision === "rejected" && !reason) {
      setFieldError("กรุณาระบุเหตุผลในการปฏิเสธ");
      reasonRef.current?.focus();
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/admin/claims/${encodeURIComponent(claimId)}/review`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: decision, reason: decision === "rejected" ? reason : undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ส่งผลลัพธ์ไม่สำเร็จ");
      setSuccess(decision === "verified" ? "ยืนยัน Claim แล้ว" : "ปฏิเสธ Claim แล้ว");
      event.currentTarget.reset();
      setDecision("");
    } catch (reasonError) {
      const message = reasonError instanceof Error ? reasonError.message : "ส่งผลลัพธ์ไม่สำเร็จ";
      const thai =
        message === "Claim was not found."
          ? "ไม่พบ Claim นี้"
          : message === "Only pending claims can be reviewed."
            ? "Claim นี้ไม่ได้อยู่ในสถานะรอตรวจสอบ"
            : message === "Provide a rejection reason."
              ? "กรุณาระบุเหตุผลในการปฏิเสธ"
              : message === "You do not have permission to review claims."
                ? "บัญชีของคุณไม่สามารถยืนยันหรือปฏิเสธ Claim ได้"
                : message;
      setError(thai);
    } finally {
      setBusy(false);
    }
  }

  const canReview = me ? can(me.role, "reviewClaims") : false;

  return (
    <>
      <header className="admin-bar">
        <div className="admin-bar-brand">AOT Admin</div>
        <button type="button" className="admin-bar-logout" onClick={logout}>
          ออกจากระบบ
        </button>
      </header>
      <main className="admin-main">
        {loadingMe ? <p className="admin-support">กำลังโหลด…</p> : null}
        {!loadingMe && me && !canReview ? (
          <div className="admin-denied">
            <h1>ไม่มีสิทธิ์ตรวจสอบ</h1>
            <p>บัญชีของคุณไม่สามารถยืนยันหรือปฏิเสธ Claim ได้</p>
          </div>
        ) : null}
        {!loadingMe && me && canReview ? (
          <>
            <h1>ตรวจสอบ Claim</h1>
            <p className="admin-support">ใส่ Claim ID แล้วเลือกยืนยันหรือปฏิเสธ</p>
            <form className="admin-form" onSubmit={onSubmit}>
              <label>
                Claim ID
                <input
                  className="admin-claim-id"
                  name="claimId"
                  required
                  maxLength={40}
                  autoComplete="off"
                  aria-invalid={Boolean(fieldError && !decision)}
                />
              </label>
              <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
                <legend style={{ fontSize: "0.875rem", fontWeight: 700, marginBottom: 8 }}>ผลการตรวจสอบ</legend>
                <div className="admin-choice">
                  <label>
                    <input
                      type="radio"
                      name="decision"
                      value="verified"
                      checked={decision === "verified"}
                      onChange={() => setDecision("verified")}
                    />
                    ยืนยัน
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="decision"
                      value="rejected"
                      checked={decision === "rejected"}
                      onChange={() => setDecision("rejected")}
                    />
                    ปฏิเสธ
                  </label>
                </div>
              </fieldset>
              {decision === "rejected" ? (
                <div className="admin-reason">
                  <label>
                    เหตุผลในการปฏิเสธ
                    <textarea
                      ref={reasonRef}
                      name="reason"
                      required
                      rows={4}
                      aria-invalid={Boolean(fieldError)}
                    />
                  </label>
                </div>
              ) : null}
              {fieldError ? <p className="admin-field-error">{fieldError}</p> : null}
              <button className="admin-btn admin-btn-gold" type="submit" disabled={busy}>
                {busy ? "กำลังส่ง…" : "ส่งผลลัพธ์"}
              </button>
              <div aria-live="polite">
                {success ? <div className="admin-banner admin-banner-success">{success}</div> : null}
                {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
              </div>
            </form>
          </>
        ) : null}
      </main>
    </>
  );
}
