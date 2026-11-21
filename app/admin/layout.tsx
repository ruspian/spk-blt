import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin-shell";
import { wajibAdmin } from "@/lib/guard";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await wajibAdmin();

  return <AdminShell nama={admin.nama}>{children}</AdminShell>;
}
