"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminOverviewPage } from "@/components/admin/AdminOverviewPage";

export default function AdminHomePage() {
  return (
    <AdminShell>
      <AdminOverviewPage />
    </AdminShell>
  );
}
