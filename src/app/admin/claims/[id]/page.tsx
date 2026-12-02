"use client";

import { use } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminClaimDetailPage } from "@/components/admin/AdminClaimDetailPage";

export default function AdminClaimDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <AdminShell>
      <AdminClaimDetailPage claimId={id} />
    </AdminShell>
  );
}
