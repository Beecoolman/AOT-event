"use client";

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminClaimsPage } from "@/components/admin/AdminClaimsPage";

export default function AdminClaimsRoute() {
  return (
    <AdminShell>
      <Suspense fallback={<div className="admin-skeleton" style={{ height: 120 }} />}>
        <AdminClaimsPage />
      </Suspense>
    </AdminShell>
  );
}
