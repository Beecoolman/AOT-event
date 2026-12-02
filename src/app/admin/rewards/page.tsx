"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminRewardsPage } from "@/components/admin/AdminOpsPages";

export default function AdminRewardsRoute() {
  return (
    <AdminShell>
      <AdminRewardsPage />
    </AdminShell>
  );
}
