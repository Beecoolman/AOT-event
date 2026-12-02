"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAuditPage } from "@/components/admin/AdminOpsPages";

export default function AdminAuditRoute() {
  return (
    <AdminShell>
      <AdminAuditPage />
    </AdminShell>
  );
}
