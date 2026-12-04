import { notFound } from "next/navigation";
import { PeriodeForm } from "@/components/periode-form";
import { Card, PageHeader } from "@/components/ui";
import { formatTanggalIso } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { KuotaAwal } from "@/types/periode";

export const dynamic = "force-dynamic";

export default async function UbahPeriodePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [periode, dusun] = await Promise.all([
    prisma.periode.findUnique({ where: { id }, include: { kuota: true } }),
    prisma.dusun.findMany({
      orderBy: { urutan: "asc" },
      select: { id: true, nama: true },
    }),
  ]);
  if (!periode) notFound();

  const kuota: Record<string, KuotaAwal> = {};
  for (const k of periode.kuota) {
    kuota[k.dusunId] = { kuota: k.kuota, cadangan: k.cadangan };
  }

  return (
    <>
      <PageHeader judul={`Ubah Periode: ${periode.nama}`} />
      <Card>
        <PeriodeForm
          dusun={dusun}
          awal={{
            id: periode.id,
            nama: periode.nama,
            tahun: periode.tahun,
            tanggalAcuan: formatTanggalIso(periode.tanggalAcuan),
            usiaMinimal: periode.usiaMinimal,
            kuota,
          }}
        />
      </Card>
    </>
  );
}
