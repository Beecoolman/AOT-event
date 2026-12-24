"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AdminControl,
  AdminFilterBar,
  AdminPageHeader,
  AdminSearchIcon,
  AdminStatusPill,
} from "./AdminUi";
import { formatUpdatedAt, useAdminSWR } from "./useAdminSWR";

type ClaimRow = {
  id: string;
  participantId: string;
  status: string;
  merchant: string;
  amountSatang: number;
  createdAt: string;
};

type ClaimsResponse = { items: ClaimRow[] };

export function AdminClaimsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "";
  const initialQ = searchParams.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [status, setStatus] = useState(initialStatus);
  const [merchant, setMerchant] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status) params.set("status", status);
    if (merchant.trim()) params.set("merchant", merchant.trim());
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    const qs = params.toString();
    return `/api/admin/claims${qs ? `?${qs}` : ""}`;
  }, [q, status, merchant, fromDate, toDate]);

  const { data, error, loading, updatedAt, reload } = useAdminSWR<ClaimsResponse>(query);
  const hasFilters = Boolean(q || status || merchant || fromDate || toDate);

  function resetFilters() {
    setQ("");
    setStatus("");
    setMerchant("");
    setFromDate("");
    setToDate("");
  }

  return (
    <>
      <AdminPageHeader
        title="Claim"
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => void reload()}>
            รีเฟรช
          </button>
        }
      />
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      <AdminFilterBar label="ตัวกรอง Claim">
        <AdminControl className="admin-ctl--search" active={Boolean(q)} icon={<AdminSearchIcon />}>
          <input
            id="claims-q"
            className="admin-ctl__field"
            type="search"
            aria-label="ค้นหา Claim"
            placeholder="Claim ID / Participant ID"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </AdminControl>
        <AdminControl className="admin-ctl--status" label="สถานะ" htmlFor="claims-status" active={Boolean(status)}>
          <select
            id="claims-status"
            className="admin-ctl__field"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">ทั้งหมด</option>
            <option value="pending">pending</option>
            <option value="verified">verified</option>
            <option value="rejected">rejected</option>
          </select>
        </AdminControl>
        <AdminControl
          className="admin-ctl--merchant"
          label="ร้านค้า"
          htmlFor="claims-merchant"
          active={Boolean(merchant)}
        >
          <input
            id="claims-merchant"
            className="admin-ctl__field"
            placeholder="ทุกร้าน"
            value={merchant}
            onChange={(event) => setMerchant(event.target.value)}
          />
        </AdminControl>
        <AdminControl
          className="admin-ctl--dates"
          label="วันที่"
          groupLabel="ช่วงวันที่"
          active={Boolean(fromDate || toDate)}
        >
          <input
            id="claims-from"
            className="admin-ctl__field"
            type="date"
            aria-label="ตั้งแต่วันที่"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
          <span className="admin-ctl__dash" aria-hidden="true">
            –
          </span>
          <input
            id="claims-to"
            className="admin-ctl__field"
            type="date"
            aria-label="ถึงวันที่"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
          />
        </AdminControl>
        {hasFilters ? (
          <>
            <span className="admin-toolbar__sep" aria-hidden="true" />
            <button type="button" className="admin-toolbar__clear" onClick={resetFilters}>
              ล้างตัวกรอง
            </button>
          </>
        ) : null}
        {data ? (
          <span className="admin-toolbar__meta">
            <strong>{data.items.length.toLocaleString("th-TH")}</strong> รายการ
          </span>
        ) : null}
      </AdminFilterBar>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Claim ID</th>
              <th>Participant ID</th>
              <th>Claim Status</th>
              <th>ร้านค้า</th>
              <th>ยอด (บาท)</th>
              <th>ส่งเมื่อ</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr data-static="true">
                <td colSpan={6}>
                  <div className="admin-skeleton" style={{ width: "60%" }} />
                </td>
              </tr>
            ) : null}
            {data && data.items.length === 0 ? (
              <tr data-static="true">
                <td colSpan={6} className="admin-empty">
                  {hasFilters ? "ไม่พบ Claim ตามเงื่อนไข" : "ยังไม่มี Claim"}
                </td>
              </tr>
            ) : null}
            {data?.items.map((claim) => (
              <tr key={claim.id} onClick={() => router.push(`/admin/claims/${claim.id}`)}>
                <td data-label="Claim ID">{claim.id}</td>
                <td data-label="Participant ID">{claim.participantId}</td>
                <td data-label="Claim Status">
                  <AdminStatusPill status={claim.status} />
                </td>
                <td data-label="ร้านค้า">{claim.merchant}</td>
                <td data-label="ยอด (บาท)">{(claim.amountSatang / 100).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</td>
                <td data-label="ส่งเมื่อ">{new Date(claim.createdAt).toLocaleString("th-TH")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
