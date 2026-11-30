import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin-shell";
import { wajibAdmin } from "@/lib/guard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await wajibAdmin();

  // Hanya baca, untuk status ringkas di sidebar
  const periodeAktif = await prisma.periode.findFirst({
    where: { aktif: true },
    select: { nama: true, dipublikasikan: true },
  });

  return (
    <AdminShell nama={admin.nama} periodeAktif={periodeAktif}>
      {children}
    </AdminShell>
  );
}
