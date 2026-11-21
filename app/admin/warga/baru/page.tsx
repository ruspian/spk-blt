import { Card, PageHeader } from "@/components/ui";
import { WargaForm } from "@/components/warga-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function WargaBaruPage() {
  const [dusun, kriteria] = await Promise.all([
    prisma.dusun.findMany({ orderBy: { urutan: "asc" }, select: { id: true, nama: true } }),
    prisma.kriteria.findMany({
      orderBy: [{ urutan: "asc" }, { kode: "asc" }],
      select: { id: true, kode: true, nama: true, sifat: true },
    }),
  ]);

  return (
    <>
      <PageHeader judul="Tambah Data Warga" />
      <Card>
        <WargaForm dusun={dusun} kriteria={kriteria} />
      </Card>
    </>
  );
}
