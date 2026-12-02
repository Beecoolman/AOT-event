"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminUsersPage } from "@/components/admin/AdminOpsPages";

export default function AdminUsersRoute() {
  return (
    <AdminShell>
      <AdminUsersPage />
    </AdminShell>
  );
}
