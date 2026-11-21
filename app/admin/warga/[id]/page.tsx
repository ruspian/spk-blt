import { notFound } from "next/navigation";
import { Card, PageHeader } from "@/components/ui";
import { WargaForm } from "@/components/warga-form";
import { formatTanggalIso } from "@/lib/age";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UbahWargaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [warga, dusun, kriteria] = await Promise.all([
    prisma.warga.findUnique({ where: { id }, include: { nilai: true } }),
    prisma.dusun.findMany({ orderBy: { urutan: "asc" }, select: { id: true, nama: true } }),
    prisma.kriteria.findMany({
      orderBy: [{ urutan: "asc" }, { kode: "asc" }],
      select: { id: true, kode: true, nama: true, sifat: true },
    }),
  ]);
  if (!warga) notFound();

  const nilai: Record<string, number> = {};
  for (const n of warga.nilai) {
    nilai[n.kriteriaId] = n.nilai;
  }

  return (
    <>
      <PageHeader judul={`Ubah Data: ${warga.nama}`} />
      <Card>
        <WargaForm
          dusun={dusun}
          kriteria={kriteria}
          awal={{
            id: warga.id,
            nik: warga.nik,
            nama: warga.nama,
            dusunId: warga.dusunId,
            tanggalLahir: formatTanggalIso(warga.tanggalLahir),
            nilai,
          }}
        />
      </Card>
    </>
  );
}
