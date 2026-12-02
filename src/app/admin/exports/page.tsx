"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminExportsPage } from "@/components/admin/AdminOpsPages";

export default function AdminExportsRoute() {
  return (
    <AdminShell>
      <AdminExportsPage />
    </AdminShell>
  );
}
