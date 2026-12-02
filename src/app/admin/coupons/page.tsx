"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCouponsPage } from "@/components/admin/AdminParticipantsAndCoupons";

export default function AdminCouponsRoute() {
  return (
    <AdminShell>
      <AdminCouponsPage />
    </AdminShell>
  );
}
