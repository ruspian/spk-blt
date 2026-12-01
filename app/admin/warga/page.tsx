import Link from "next/link";
import { Suspense } from "react";
import {
  DaftarSementara,
  IngatDaftar,
  PemegangDaftarLama,
} from "@/components/daftar-lama";
import { FilterWarga } from "@/components/filter-warga";
import { PeringatanHitung } from "@/components/peringatan-hitung";
import { LoadingShell } from "@/components/skeleton";
import { SkeletonDaftarWarga } from "@/components/skeleton-halaman";
import { btnPrimary, Card, PageHeader } from "@/components/ui";
import { formatTanggalIndonesia, hitungUsia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { SearchParamsWarga } from "@/types/warga";
import DaftarWarga from "@/components/daftarWarga";

export const dynamic = "force-dynamic";

export default async function WargaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsWarga>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const dusunId = typeof sp.dusun === "string" ? sp.dusun : "";
  const halamanMentah = Number.parseInt(
    typeof sp.hal === "string" ? sp.hal : "1",
    10,
  );
  const halaman =
    Number.isFinite(halamanMentah) && halamanMentah > 0 ? halamanMentah : 1;

  const [periodeAktif, daftarDusun] = await Promise.all([
    prisma.periode.findFirst({ where: { aktif: true } }),
    prisma.dusun.findMany({
      orderBy: { urutan: "asc" },
      select: { id: true, nama: true },
    }),
  ]);

  const tanggalAcuan = periodeAktif?.tanggalAcuan ?? new Date();
  const usiaMinimal = periodeAktif?.usiaMinimal ?? 40;

  return (
    <>
      <PageHeader
        judul="Data Warga"
        deskripsi={`Syarat usia minimal ${usiaMinimal} tahun dihitung per ${formatTanggalIndonesia(tanggalAcuan)}. Warga yang belum memenuhi syarat atau nilainya belum lengkap tidak ikut perhitungan.`}
        aksi={
          <Link href="/admin/warga/baru" className={btnPrimary}>
            + Tambah warga
          </Link>
        }
      />

      {sp.hitung === "gagal" ? <PeringatanHitung /> : null}

      <Card className="mb-5">
        <FilterWarga q={q} dusunId={dusunId} daftarDusun={daftarDusun} />
      </Card>

      <PemegangDaftarLama>
        <Suspense
          key={`${q}|${dusunId}|${halaman}`}
          fallback={
            <DaftarSementara
              skeleton={
                <LoadingShell label="Memuat data warga...">
                  <SkeletonDaftarWarga />
                </LoadingShell>
              }
            />
          }
        >
          <IngatDaftar>
            <DaftarWarga
              q={q}
              dusunId={dusunId}
              halaman={halaman}
              tanggalAcuan={tanggalAcuan}
              usiaMinimal={usiaMinimal}
            />
          </IngatDaftar>
        </Suspense>
      </PemegangDaftarLama>
    </>
  );
}
