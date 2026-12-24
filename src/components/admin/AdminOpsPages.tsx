"use client";

import { FormEvent, useMemo, useState } from "react";
import { can } from "@/domain/admin";
import { useAdminSession } from "./AdminShell";
import { AdminDenied, AdminDialog, AdminPageHeader, AdminStatusPill } from "./AdminUi";
import { formatUpdatedAt, useAdminSWR } from "./useAdminSWR";

type IssuanceRow = {
  id: string;
  skuCode: string;
  skuNameTh: string;
  participantId: string;
  claimId: string;
  status: string;
  createdAt: string;
};

type StockRow = { code: string; nameTh: string; remainingStock: number; totalStock: number; winProbabilityPercent: number };

type RewardsPayload = {
  issuances: IssuanceRow[];
  stock: StockRow[];
  config: {
    maxInstantRewardsPerParticipant: number;
    noWinProbabilityPercent: number;
    rightsPerVerifiedClaim: number;
  };
};

export function AdminRewardsPage() {
  const { me } = useAdminSession();
  const [tab, setTab] = useState<"list" | "stock" | "config">("list");
  const [redeemTarget, setRedeemTarget] = useState<IssuanceRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { data, error, loading, updatedAt, reload } = useAdminSWR<RewardsPayload>("/api/admin/rewards");

  if (!me) return null;
  const canConfig = can(me.role, "configureInstantWin");

  async function markRedeemed() {
    if (!redeemTarget) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/rewards/${encodeURIComponent(redeemTarget.id)}/mark-redeemed`, {
        method: "POST",
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "บันทึกไม่สำเร็จ");
      setRedeemTarget(null);
      setMessage("ทำเครื่องหมาย redeemed แล้ว");
      await reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "บันทึกไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveConfig(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/rewards/config", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          maxInstantRewardsPerParticipant: Number(form.get("maxInstantRewardsPerParticipant")),
          noWinProbabilityPercent: Number(form.get("noWinProbabilityPercent")),
          rightsPerVerifiedClaim: Number(form.get("rightsPerVerifiedClaim")),
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "บันทึกการตั้งค่าไม่สำเร็จ");
      setMessage("บันทึกการตั้งค่าแล้ว");
      await reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "บันทึกการตั้งค่าไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHeader title="Instant Reward" updatedAt={formatUpdatedAt(updatedAt)} />
      <div className="admin-tabs" role="tablist">
        <button type="button" className="admin-tab" aria-selected={tab === "list"} onClick={() => setTab("list")}>
          รายการออกของ
        </button>
        <button type="button" className="admin-tab" aria-selected={tab === "stock"} onClick={() => setTab("stock")}>
          สต็อก
        </button>
        {canConfig ? (
          <button type="button" className="admin-tab" aria-selected={tab === "config"} onClick={() => setTab("config")}>
            การตั้งค่า
          </button>
        ) : null}
      </div>
      {message ? <div className="admin-banner admin-banner-success">{message}</div> : null}
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      {loading && !data ? <div className="admin-skeleton" style={{ height: 120 }} /> : null}

      {tab === "list" && data ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Participant</th>
                <th>Claim</th>
                <th>status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.issuances.length === 0 ? (
                <tr data-static="true">
                  <td colSpan={5} className="admin-empty">
                    ยังไม่มี Instant Reward ที่ออก
                  </td>
                </tr>
              ) : (
                data.issuances.map((row) => (
                  <tr key={row.id} data-static="true">
                    <td data-label="SKU">
                      {row.skuCode} · {row.skuNameTh}
                    </td>
                    <td data-label="Participant">{row.participantId}</td>
                    <td data-label="Claim">{row.claimId}</td>
                    <td data-label="status">
                      <AdminStatusPill status={row.status} />
                    </td>
                    <td className="admin-cell-action">
                      {row.status === "awarded" && can(me.role, "markRewardRedeemed") ? (
                        <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setRedeemTarget(row)}>
                          ทำเครื่องหมาย redeemed
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === "stock" && data ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>ชื่อ</th>
                <th>คงเหลือ</th>
                <th>ทั้งหมด</th>
                <th>โอกาส (%)</th>
              </tr>
            </thead>
            <tbody>
              {data.stock.length === 0 ? (
                <tr data-static="true">
                  <td colSpan={5} className="admin-empty">
                    ยังไม่มี SKU ในแคมเปญ
                  </td>
                </tr>
              ) : (
                data.stock.map((row) => (
                  <tr key={row.code} data-static="true">
                    <td data-label="SKU">{row.code}</td>
                    <td data-label="ชื่อ">{row.nameTh}</td>
                    <td data-label="คงเหลือ">{row.remainingStock}</td>
                    <td data-label="ทั้งหมด">{row.totalStock}</td>
                    <td data-label="โอกาส (%)">{row.winProbabilityPercent}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === "config" && data && canConfig ? (
        <form className="admin-form" onSubmit={onSaveConfig} style={{ maxWidth: 420 }}>
          <label>
            สิทธิ์ต่อ Claim ที่ verified
            <input
              name="rightsPerVerifiedClaim"
              type="number"
              min={0}
              defaultValue={data.config.rightsPerVerifiedClaim}
              required
            />
          </label>
          <label>
            max Instant Reward ต่อ Participant
            <input
              name="maxInstantRewardsPerParticipant"
              type="number"
              min={0}
              defaultValue={data.config.maxInstantRewardsPerParticipant}
              required
            />
          </label>
          <label>
            no-win (%)
            <input
              name="noWinProbabilityPercent"
              type="number"
              min={0}
              max={100}
              defaultValue={data.config.noWinProbabilityPercent}
              required
            />
          </label>
          <p className="admin-updated">โอกาสต่อ SKU แก้ในตารางสต็อก (รวมกับ no-win ต้องได้ 100)</p>
          <button className="admin-btn admin-btn-gold" type="submit" disabled={busy}>
            บันทึกการตั้งค่า
          </button>
        </form>
      ) : null}

      {redeemTarget ? (
        <AdminDialog
          title="ยืนยัน mark redeemed"
          onClose={() => setRedeemTarget(null)}
          actions={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setRedeemTarget(null)}>
                ยกเลิก
              </button>
              <button type="button" className="admin-btn admin-btn-navy" disabled={busy} onClick={() => void markRedeemed()}>
                ยืนยัน
              </button>
            </>
          }
        >
          <p>
            {redeemTarget.skuCode} สำหรับ Participant {redeemTarget.participantId} จะเป็น redeemed ถาวร
          </p>
        </AdminDialog>
      ) : null}
    </>
  );
}

export function AdminExportsPage() {
  const { me } = useAdminSession();
  const [format, setFormat] = useState<"csv">("csv");
  const [dataset, setDataset] = useState("claims");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!me) return null;
  if (!can(me.role, "exportReports")) return <AdminDenied />;

  async function download() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/exports?dataset=${encodeURIComponent(dataset)}&format=csv`,
      );
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.error || "ส่งออกไม่สำเร็จ");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `aot-${dataset}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "ส่งออกไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHeader title="ส่งออกข้อมูล" />
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <div className="admin-panel">
        <div className="admin-panel-body">
          <form
            className="admin-form"
            onSubmit={(event) => {
              event.preventDefault();
              void download();
            }}
          >
            <label>
              ชุดข้อมูล
              <select value={dataset} onChange={(event) => setDataset(event.target.value)}>
                <option value="participants">ผู้เข้าร่วม</option>
                <option value="claims">Claim</option>
                <option value="coupons">Lucky Draw Coupon</option>
                <option value="rewards">Instant Reward</option>
              </select>
            </label>
            <label>
              รูปแบบ
              <select value={format} onChange={() => setFormat("csv")} disabled>
                <option value="csv">CSV</option>
              </select>
            </label>
            <p className="admin-updated">รอบนี้รองรับ CSV เท่านั้น (Excel จะเพิ่มเมื่อมีไลบรารีแปลงไฟล์)</p>
            <button className="admin-btn admin-btn-navy" type="submit" disabled={busy}>
              {busy ? "กำลังเตรียมไฟล์…" : "ดาวน์โหลด"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

type AuditRow = {
  id: string;
  createdAt: string;
  actorAdminUserId: string;
  action: string;
  subjectType: string;
  subjectId: string;
  reason: string | null;
};

export function AdminAuditPage() {
  const { me } = useAdminSession();
  const { data, error, loading, updatedAt, reload } = useAdminSWR<{ items: AuditRow[] }>("/api/admin/audit");

  if (!me) return null;
  if (!can(me.role, "viewAuditLog")) return <AdminDenied />;

  return (
    <>
      <AdminPageHeader
        title="Audit Log"
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => void reload()}>
            รีเฟรช
          </button>
        }
      />
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>เวลา</th>
              <th>ผู้ทำรายการ</th>
              <th>action</th>
              <th>subject</th>
              <th>เหตุผล</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr data-static="true">
                <td colSpan={5}>
                  <div className="admin-skeleton" style={{ width: "55%" }} />
                </td>
              </tr>
            ) : null}
            {data && data.items.length === 0 ? (
              <tr data-static="true">
                <td colSpan={5} className="admin-empty">
                  ยังไม่มี Audit Log Entry
                </td>
              </tr>
            ) : null}
            {data?.items.map((row) => (
              <tr key={row.id} data-static="true">
                <td data-label="เวลา">{new Date(row.createdAt).toLocaleString("th-TH")}</td>
                <td data-label="ผู้ทำรายการ">{row.actorAdminUserId}</td>
                <td data-label="action">{row.action}</td>
                <td data-label="subject">
                  {row.subjectType} <span className="admin-id">{row.subjectId}</span>
                </td>
                <td data-label="เหตุผล">{row.reason || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

type UserRow = { id: string; email: string; role: string; createdAt: string };

export function AdminUsersPage() {
  const { me } = useAdminSession();
  const [createOpen, setCreateOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const { data, loading, updatedAt, reload } = useAdminSWR<{ items: UserRow[] }>("/api/admin/users");

  const adminCount = useMemo(() => data?.items.filter((row) => row.role === "Admin").length ?? 0, [data]);

  if (!me) return null;
  if (!can(me.role, "manageAdminUsers")) return <AdminDenied />;

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          role: form.get("role"),
          password: form.get("password"),
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "สร้างไม่สำเร็จ");
      setCreatedPassword(String(form.get("password") || ""));
      setCreateOpen(false);
      await reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "สร้างไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(userId: string, role: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "เปลี่ยน role ไม่สำเร็จ");
      await reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "เปลี่ยน role ไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="ผู้ใช้ Admin"
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-navy" onClick={() => setCreateOpen(true)}>
            สร้างผู้ใช้
          </button>
        }
      />
      {createdPassword ? (
        <div className="admin-banner admin-banner-success">
          สร้างบัญชีแล้ว — รหัสเริ่มต้น (แสดงครั้งนี้เท่านั้น): <strong>{createdPassword}</strong>
        </div>
      ) : null}
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>อีเมล</th>
              <th>role</th>
              <th>สร้างเมื่อ</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr data-static="true">
                <td colSpan={4}>
                  <div className="admin-skeleton" style={{ width: "45%" }} />
                </td>
              </tr>
            ) : null}
            {data?.items.map((row) => {
              const lastAdmin = row.role === "Admin" && adminCount <= 1;
              return (
                <tr key={row.id} data-static="true">
                  <td data-label="อีเมล">{row.email}</td>
                  <td data-label="role">{row.role}</td>
                  <td data-label="สร้างเมื่อ">{new Date(row.createdAt).toLocaleString("th-TH")}</td>
                  <td className="admin-cell-action">
                    <select
                      className="admin-select"
                      value={row.role}
                      disabled={busy || lastAdmin}
                      onChange={(event) => void changeRole(row.id, event.target.value)}
                    >
                      <option value="Viewer">Viewer</option>
                      <option value="Staff">Staff</option>
                      <option value="Admin">Admin</option>
                    </select>
                    {lastAdmin ? (
                      <div className="admin-updated">ต้องเหลือ Admin อย่างน้อย 1 บัญชี</div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {createOpen ? (
        <AdminDialog
          title="สร้างผู้ใช้ Admin"
          onClose={() => setCreateOpen(false)}
          actions={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setCreateOpen(false)}>
                ยกเลิก
              </button>
              <button form="create-admin-user" type="submit" className="admin-btn admin-btn-navy" disabled={busy}>
                สร้าง
              </button>
            </>
          }
        >
          <form id="create-admin-user" className="admin-form" onSubmit={onCreate}>
            <label>
              อีเมล
              <input name="email" type="email" required />
            </label>
            <label>
              role
              <select name="role" defaultValue="Staff">
                <option value="Viewer">Viewer</option>
                <option value="Staff">Staff</option>
                <option value="Admin">Admin</option>
              </select>
            </label>
            <label>
              รหัสผ่านเริ่มต้น
              <input name="password" type="text" minLength={8} required />
            </label>
          </form>
        </AdminDialog>
      ) : null}
    </>
  );
}
