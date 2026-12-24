"use client";

import { useMemo, useState } from "react";
import {
  AdminControl,
  AdminDialog,
  AdminFilterBar,
  AdminPageHeader,
  AdminSearchIcon,
  AdminStatusPill,
} from "./AdminUi";
import { formatUpdatedAt, useAdminSWR } from "./useAdminSWR";

type ParticipantRow = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  country: string;
  claimCount: number;
  verifiedCount: number;
};

type ParticipantsResponse = { items: ParticipantRow[]; total: number; exactId: string | null };

export function AdminParticipantsPage() {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<ParticipantRow | null>(null);
  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    return `/api/admin/participants${qs ? `?${qs}` : ""}`;
  }, [q]);
  const { data, error, loading, updatedAt, reload } = useAdminSWR<ParticipantsResponse>(query);

  const exact =
    data?.exactId && data.exactId === q.trim().toUpperCase()
      ? data.items.find((row) => row.id === data.exactId)
      : undefined;

  return (
    <>
      <AdminPageHeader
        title="ผู้เข้าร่วม"
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => void reload()}>
            รีเฟรช
          </button>
        }
      />
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <AdminFilterBar label="ค้นหาผู้เข้าร่วม">
        <AdminControl
          className="admin-ctl--search admin-ctl--search-wide"
          active={Boolean(q)}
          icon={<AdminSearchIcon />}
        >
          <input
            id="participants-q"
            className="admin-ctl__field"
            type="search"
            aria-label="ค้นหาผู้เข้าร่วม"
            placeholder="ชื่อ / อีเมล / มือถือ / Participant ID"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </AdminControl>
        {q ? (
          <>
            <span className="admin-toolbar__sep" aria-hidden="true" />
            <button type="button" className="admin-toolbar__clear" onClick={() => setQ("")}>
              ล้างตัวกรอง
            </button>
          </>
        ) : null}
        {data ? (
          <span className="admin-toolbar__meta">
            <strong>{data.total.toLocaleString("th-TH")}</strong> คน
            {data.total > data.items.length ? ` (แสดง ${data.items.length.toLocaleString("th-TH")} คน)` : null}
          </span>
        ) : null}
      </AdminFilterBar>
      {exact ? (
        <section className="admin-contact" aria-label={`ข้อมูลติดต่อ ${exact.id}`}>
          <strong className="admin-contact__id">{exact.id}</strong>
          <span className="admin-contact__name">
            {exact.firstName} {exact.lastName}&nbsp;· {exact.country}
          </span>
          <a href={`tel:${exact.mobile}`}>{exact.mobile}</a>
          <a href={`mailto:${exact.email}`}>{exact.email}</a>
        </section>
      ) : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Participant ID</th>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>มือถือ</th>
              <th>ประเทศ</th>
              <th>Claim</th>
              <th>verified</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr data-static="true">
                <td colSpan={7}>
                  <div className="admin-skeleton" style={{ width: "50%" }} />
                </td>
              </tr>
            ) : null}
            {data && data.items.length === 0 ? (
              <tr data-static="true">
                <td colSpan={7} className="admin-empty">
                  {q ? "ไม่พบผู้เข้าร่วมที่ค้นหา" : "ยังไม่มีผู้เข้าร่วม"}
                </td>
              </tr>
            ) : null}
            {data?.items.map((row) => (
              <tr key={row.id} onClick={() => setSelected(row)}>
                <td data-label="Participant ID">{row.id}</td>
                <td data-label="ชื่อ">
                  {row.firstName} {row.lastName}
                </td>
                <td data-label="อีเมล">{row.email}</td>
                <td data-label="มือถือ">{row.mobile}</td>
                <td data-label="ประเทศ">{row.country}</td>
                <td data-label="Claim">{row.claimCount}</td>
                <td data-label="verified">{row.verifiedCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected ? (
        <AdminDialog
          title="สรุป Participant"
          onClose={() => setSelected(null)}
          actions={
            <>
              <a className="admin-btn admin-btn-ghost" href={`/admin/claims?q=${encodeURIComponent(selected.id)}`}>
                ดู Claim ที่เกี่ยวข้อง
              </a>
              <button type="button" className="admin-btn admin-btn-navy" onClick={() => setSelected(null)}>
                ปิด
              </button>
            </>
          }
        >
          <p>
            <strong>{selected.id}</strong>
            <br />
            {selected.firstName} {selected.lastName}
            <br />
            {selected.email}&nbsp;· {selected.mobile}&nbsp;· {selected.country}
            <br />
            Claim ทั้งหมด {selected.claimCount} (verified {selected.verifiedCount})
          </p>
        </AdminDialog>
      ) : null}
    </>
  );
}

type CouponRow = {
  id: string;
  qrReference: string;
  participantId: string;
  claimId: string;
  status: string;
  issuedAt: string;
};

export function AdminCouponsPage() {
  const [q, setQ] = useState("");
  const [qrLookup, setQrLookup] = useState("");
  const [lookupResult, setLookupResult] = useState<string>("");
  const [markTarget, setMarkTarget] = useState<CouponRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    return `/api/admin/coupons${qs ? `?${qs}` : ""}`;
  }, [q]);
  const { data, error, loading, updatedAt, reload } = useAdminSWR<{ items: CouponRow[] }>(query);

  async function lookupByQr() {
    setLookupResult("");
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/coupons/lookup?qr=${encodeURIComponent(qrLookup.trim())}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "ค้นหาไม่สำเร็จ");
      setLookupResult(
        `${json.coupon.id} · ${json.coupon.status} · Participant ${json.coupon.participantId}`,
      );
    } catch (reason) {
      setLookupResult(reason instanceof Error ? reason.message : "ค้นหาไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  async function markUsed() {
    if (!markTarget) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/coupons/${encodeURIComponent(markTarget.id)}/mark-used`, {
        method: "POST",
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "ทำเครื่องหมายไม่สำเร็จ");
      setMarkTarget(null);
      setMessage("ทำเครื่องหมาย used แล้ว");
      await reload();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "ทำเครื่องหมายไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHeader title="Lucky Draw Coupon" updatedAt={formatUpdatedAt(updatedAt)} />
      {lookupResult ? <div className="admin-banner admin-banner-success">{lookupResult}</div> : null}
      {message ? <div className="admin-banner admin-banner-success">{message}</div> : null}
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <AdminFilterBar label="ค้นหาและ Lookup คูปอง">
        <AdminControl className="admin-ctl--search" active={Boolean(q)} icon={<AdminSearchIcon />}>
          <input
            id="coupons-q"
            className="admin-ctl__field"
            type="search"
            aria-label="ค้นหาคูปอง"
            placeholder="Coupon / QR / Participant / Claim"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </AdminControl>
        {q ? (
          <>
            <span className="admin-toolbar__sep" aria-hidden="true" />
            <button type="button" className="admin-toolbar__clear" onClick={() => setQ("")}>
              ล้างตัวกรอง
            </button>
          </>
        ) : null}
        <div className="admin-toolbar__utility">
          {data ? (
            <span className="admin-toolbar__meta">
              <strong>{data.items.length.toLocaleString("th-TH")}</strong> ใบ
            </span>
          ) : null}
          <span className="admin-toolbar__sep" aria-hidden="true" />
          <AdminControl className="admin-ctl--qr" label="QR" htmlFor="coupons-qr" active={Boolean(qrLookup)}>
            <input
              id="coupons-qr"
              className="admin-ctl__field"
              placeholder="วางรหัส QR"
              value={qrLookup}
              onChange={(event) => setQrLookup(event.target.value)}
            />
            <button
              type="button"
              className="admin-ctl__action"
              disabled={busy || !qrLookup.trim()}
              onClick={() => void lookupByQr()}
            >
              Lookup
            </button>
          </AdminControl>
        </div>
      </AdminFilterBar>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Coupon</th>
              <th>QR ref</th>
              <th>Participant</th>
              <th>Claim</th>
              <th>status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr data-static="true">
                <td colSpan={6}>
                  <div className="admin-skeleton" style={{ width: "40%" }} />
                </td>
              </tr>
            ) : null}
            {data && data.items.length === 0 ? (
              <tr data-static="true">
                <td colSpan={6} className="admin-empty">
                  ยังไม่มี Lucky Draw Coupon
                </td>
              </tr>
            ) : null}
            {data?.items.map((row) => (
              <tr key={row.id} data-static="true">
                <td data-label="Coupon">{row.id}</td>
                <td data-label="QR ref">{row.qrReference}</td>
                <td data-label="Participant">{row.participantId}</td>
                <td data-label="Claim">{row.claimId}</td>
                <td data-label="status">
                  <AdminStatusPill status={row.status} />
                </td>
                <td className="admin-cell-action">
                  {row.status === "valid" ? (
                    <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setMarkTarget(row)}>
                      ทำเครื่องหมายว่า used
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {markTarget ? (
        <AdminDialog
          title="ยืนยัน mark used"
          onClose={() => setMarkTarget(null)}
          actions={
            <>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setMarkTarget(null)}>
                ยกเลิก
              </button>
              <button type="button" className="admin-btn admin-btn-navy" disabled={busy} onClick={() => void markUsed()}>
                ยืนยัน
              </button>
            </>
          }
        >
          <p>
            Coupon <strong>{markTarget.id}</strong> จะเปลี่ยนเป็น used และไม่สามารถย้อนกลับได้
          </p>
        </AdminDialog>
      ) : null}
    </>
  );
}
