import { notFound } from "next/navigation";
import { KriteriaForm } from "@/components/kriteria-form";
import { Card, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UbahKriteriaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kriteria = await prisma.kriteria.findUnique({ where: { id } });
  if (!kriteria) notFound();

  return (
    <>
      <PageHeader judul={`Ubah Kriteria ${kriteria.kode}`} />
      <Card>
        <KriteriaForm
          awal={{
            id: kriteria.id,
            kode: kriteria.kode,
            nama: kriteria.nama,
            sifat: kriteria.sifat,
            bobot: kriteria.bobot,
          }}
        />
      </Card>
    </>
  );
}
