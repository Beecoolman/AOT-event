"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { can } from "@/domain/admin";
import { useAdminSession } from "./AdminShell";
import { AdminDialog, AdminPageHeader, AdminStatusPill } from "./AdminUi";
import { formatUpdatedAt, useAdminSWR } from "./useAdminSWR";

type ClaimDetail = {
  id: string;
  participantId: string;
  merchant: string;
  receiptNo: string;
  purchaseDate: string;
  amountSatang: number;
  status: "pending" | "verified" | "rejected";
  rightsAwarded: number;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  receiptUrl: string | null;
  participant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
  } | null;
};

export function AdminClaimDetailPage({ claimId }: { claimId: string }) {
  const router = useRouter();
  const { me } = useAdminSession();
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const { data, error, loading, updatedAt, reload } = useAdminSWR<ClaimDetail>(
    `/api/admin/claims/${encodeURIComponent(claimId)}`,
  );
  const [decision, setDecision] = useState<"verified" | "rejected" | "">("");
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [reverseOpen, setReverseOpen] = useState(false);
  const [reverseTarget, setReverseTarget] = useState<"verified" | "rejected" | "">("");

  useEffect(() => {
    if (decision === "rejected") reasonRef.current?.focus();
  }, [decision]);

  async function onReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!decision) return;
    const form = new FormData(event.currentTarget);
    const reason = String(form.get("reason") || "").trim();
    if (decision === "rejected" && !reason) {
      setBanner({ type: "err", text: "กรุณาระบุเหตุผลในการปฏิเสธ" });
      return;
    }
    setBusy(true);
    setBanner(null);
    try {
      const response = await fetch(`/api/admin/claims/${encodeURIComponent(claimId)}/review`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: decision, reason: decision === "rejected" ? reason : undefined }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "ส่งผลลัพธ์ไม่สำเร็จ");
      setBanner({ type: "ok", text: decision === "verified" ? "ยืนยัน Claim แล้ว" : "ปฏิเสธ Claim แล้ว" });
      setDecision("");
      await reload();
    } catch (reason) {
      setBanner({ type: "err", text: reason instanceof Error ? reason.message : "ส่งผลลัพธ์ไม่สำเร็จ" });
    } finally {
      setBusy(false);
    }
  }

  async function onReverse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reverseTarget) return;
    const form = new FormData(event.currentTarget);
    const reason = String(form.get("reason") || "").trim();
    if (!reason) {
      setBanner({ type: "err", text: "กรุณาระบุเหตุผลการกลับสถานะ" });
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/claims/${encodeURIComponent(claimId)}/reverse`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: reverseTarget, reason }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "กลับสถานะไม่สำเร็จ");
      setReverseOpen(false);
      setBanner({ type: "ok", text: "กลับสถานะ Claim แล้ว" });
      await reload();
    } catch (reason) {
      setBanner({ type: "err", text: reason instanceof Error ? reason.message : "กลับสถานะไม่สำเร็จ" });
    } finally {
      setBusy(false);
    }
  }

  if (!me) return null;

  return (
    <>
      <AdminPageHeader
        title={`Claim ${claimId}`}
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => router.push("/admin/claims")}>
            กลับรายการ
          </button>
        }
      />
      <p className="admin-updated" style={{ marginTop: -8, marginBottom: 14 }}>
        <Link href="/admin/claims">Claim</Link> → {claimId}
      </p>
      {banner ? (
        <div className={`admin-banner admin-banner-${banner.type === "ok" ? "success" : "error"}`}>{banner.text}</div>
      ) : null}
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      {loading && !data ? <div className="admin-skeleton" style={{ height: 200 }} /> : null}
      {data ? (
        <div className="admin-detail-grid">
          <div className="admin-receipt-frame">
            {data.receiptUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.receiptUrl} alt="Receipt" />
            ) : (
              <p className="admin-empty">ไม่มีรูป Receipt</p>
            )}
          </div>
          <div className="admin-panel">
            <div className="admin-panel-head">รายละเอียด</div>
            <div className="admin-panel-body" style={{ display: "grid", gap: 10 }}>
              <div>
                Claim Status: <AdminStatusPill status={data.status} />
              </div>
              <div>Participant ID: {data.participantId}</div>
              {data.participant ? (
                <div>
                  {data.participant.firstName} {data.participant.lastName}
                  <br />
                  {data.participant.email}&nbsp;· {data.participant.mobile}
                </div>
              ) : null}
              <div>ร้านค้า: {data.merchant}</div>
              <div>เลขที่ใบเสร็จ: {data.receiptNo}</div>
              <div>วันที่ซื้อ: {data.purchaseDate}</div>
              <div>
                ยอด: {(data.amountSatang / 100).toLocaleString("th-TH", { minimumFractionDigits: 2 })} บาท
              </div>
              <div>สิทธิ์ที่ได้รับ: {data.rightsAwarded}</div>
              {data.rejectionReason ? <div>เหตุผลปฏิเสธ: {data.rejectionReason}</div> : null}
              <div>ส่งเมื่อ: {new Date(data.createdAt).toLocaleString("th-TH")}</div>

              {data.status === "pending" && can(me.role, "reviewClaims") ? (
                <form className="admin-form" onSubmit={onReview} style={{ marginTop: 8 }}>
                  <div className="admin-choice" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <label>
                      <input
                        type="radio"
                        name="decision"
                        checked={decision === "verified"}
                        onChange={() => setDecision("verified")}
                      />{" "}
                      ยืนยัน
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="decision"
                        checked={decision === "rejected"}
                        onChange={() => setDecision("rejected")}
                      />{" "}
                      ปฏิเสธ
                    </label>
                  </div>
                  {decision === "rejected" ? (
                    <label>
                      เหตุผล
                      <textarea name="reason" ref={reasonRef} required />
                    </label>
                  ) : null}
                  <button className="admin-btn admin-btn-navy" type="submit" disabled={busy || !decision}>
                    {busy ? "กำลังบันทึก…" : "บันทึกผลตรวจ"}
                  </button>
                </form>
              ) : null}

              {data.status !== "pending" && can(me.role, "reverseClaimStatus") ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-danger"
                  onClick={() => {
                    setReverseTarget(data.status === "verified" ? "rejected" : "verified");
                    setReverseOpen(true);
                  }}
                >
                  กลับสถานะ
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {reverseOpen ? (
        <AdminDialog
          title="ยืนยันการกลับสถานะ"
          onClose={() => setReverseOpen(false)}
          actions={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setReverseOpen(false)}>
                ยกเลิก
              </button>
              <button form="reverse-form" type="submit" className="admin-btn admin-btn-danger" disabled={busy}>
                ยืนยันกลับสถานะ
              </button>
            </>
          }
        >
          <p>
            จะเปลี่ยนเป็น <strong>{reverseTarget}</strong> — การกระทำนี้มีผลต่อสิทธิ์ / Coupon / Instant Reward
          </p>
          <form id="reverse-form" className="admin-form" onSubmit={onReverse}>
            <label>
              เหตุผล
              <textarea name="reason" required />
            </label>
          </form>
        </AdminDialog>
      ) : null}
    </>
  );
}
