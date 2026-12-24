"use client";

import Link from "next/link";
import { AdminPageHeader } from "./AdminUi";
import { formatUpdatedAt, useAdminSWR } from "./useAdminSWR";

export type OverviewMetrics = {
  participantCount: number;
  claims: { pending: number; verified: number; rejected: number; total: number };
  couponCount: number;
  instantRewardsIssued: number;
  stockBySku: Array<{ code: string; nameTh: string; remainingStock: number }>;
};

export function AdminOverviewPage() {
  const { data, error, loading, updatedAt, reload } = useAdminSWR<OverviewMetrics>("/api/admin/metrics");
  const pending = data?.claims.pending ?? 0;
  const hasPending = pending > 0;

  return (
    <>
      <AdminPageHeader
        title="ภาพรวม"
        updatedAt={formatUpdatedAt(updatedAt)}
        actions={
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => void reload()}>
            รีเฟรช
          </button>
        }
      />
      {error ? <div className="admin-banner admin-banner-error">{error}</div> : null}
      {loading && !data ? (
        <div className="admin-metric-strip">
          {[0, 1, 2, 3].map((key) => (
            <div className="admin-metric-cell" key={key}>
              <div className="admin-skeleton" style={{ width: 80, marginBottom: 12 }} />
              <div className="admin-skeleton" style={{ width: 48, height: 28 }} />
            </div>
          ))}
        </div>
      ) : null}
      {data ? (
        <>
          <div className="admin-metric-strip" aria-label="ตัวชี้วัดแคมเปญ">
            <div className="admin-metric-cell">
              <p className="admin-metric-label">ผู้เข้าร่วม</p>
              <p className="admin-metric-value">{data.participantCount}</p>
            </div>
            <div className={`admin-metric-cell${hasPending ? " admin-metric-cell--attention" : ""}`}>
              <p className="admin-metric-label">{hasPending ? "Claim รอตรวจสอบ" : "Claim"}</p>
              <p className={`admin-metric-value${hasPending ? " admin-metric-pending" : ""}`}>
                {hasPending ? data.claims.pending : data.claims.total}
              </p>
              <div className="admin-metric-sub">
                {hasPending ? (
                  <span>
                    ทั้งหมด <strong>{data.claims.total}</strong>
                  </span>
                ) : (
                  <span>
                    pending <strong>{data.claims.pending}</strong>
                  </span>
                )}
                <span>
                  verified <strong>{data.claims.verified}</strong>
                </span>
                <span>
                  rejected <strong>{data.claims.rejected}</strong>
                </span>
              </div>
            </div>
            <div className="admin-metric-cell">
              <p className="admin-metric-label">Lucky Draw Coupon</p>
              <p className="admin-metric-value">{data.couponCount}</p>
            </div>
            <div className="admin-metric-cell">
              <p className="admin-metric-label">Instant Reward ที่ออกแล้ว</p>
              <p className="admin-metric-value">{data.instantRewardsIssued}</p>
            </div>
          </div>
          {hasPending ? (
            <div className="admin-attention-bar">
              <span>มี Claim รอตรวจสอบ {pending} รายการ</span>
              <Link href="/admin/claims?status=pending">เปิดคิว pending</Link>
            </div>
          ) : (
            <div className="admin-attention-bar admin-attention-bar--quiet">
              <span>ไม่มี Claim รอตรวจสอบ</span>
              <Link href="/admin/claims">ดู Claim ทั้งหมด</Link>
            </div>
          )}
          <div className="admin-panel">
            <div className="admin-panel-head">สต็อกคงเหลือตาม SKU</div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>ชื่อ</th>
                    <th className="admin-num">คงเหลือ</th>
                  </tr>
                </thead>
                <tbody>
                  {data.stockBySku.length === 0 ? (
                    <tr data-static="true">
                      <td colSpan={3} className="admin-empty">
                        ยังไม่มี SKU ในแคมเปญ
                      </td>
                    </tr>
                  ) : (
                    data.stockBySku.map((sku) => (
                      <tr key={sku.code} data-static="true">
                        <td data-label="SKU">{sku.code}</td>
                        <td data-label="ชื่อ">{sku.nameTh}</td>
                        <td className="admin-num" data-label="คงเหลือ">{sku.remainingStock}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
