"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { AdminParticipantsPage } from "@/components/admin/AdminParticipantsAndCoupons";

export default function AdminParticipantsRoute() {
  return (
    <AdminShell>
      <AdminParticipantsPage />
    </AdminShell>
  );
}
