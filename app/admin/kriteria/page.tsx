import Link from "next/link";
import { hapusKriteria } from "@/app/actions/kriteria";
import { FormHapus } from "@/components/form-hapus";
import { KriteriaForm } from "@/components/kriteria-form";
import { PeringatanHitung } from "@/components/peringatan-hitung";
import {
  angkaClass,
  btnSecondary,
  Card,
  formatAngka,
  judulBagianClass,
  PageHeader,
  SifatBadge,
  tdClass,
  tdRapatClass,
  thRapatClass,
} from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function KriteriaPage({
  searchParams,
}: {
  searchParams: Promise<{ hitung?: string }>;
}) {
  const { hitung } = await searchParams;
  const daftar = await prisma.kriteria.findMany({
    orderBy: [{ urutan: "asc" }, { kode: "asc" }],
  });
  const totalBobot = daftar.reduce((jumlah, k) => jumlah + k.bobot, 0);

  return (
    <>
      <PageHeader
        judul="Kriteria Penilaian"
        deskripsi="Tambah, ubah, atau hapus kriteria kapan saja. Bobot dinormalisasi ulang otomatis dan peringkat periode aktif diperbarui seketika."
      />

      {hitung === "gagal" ? <PeringatanHitung /> : null}

      <Card className="mb-5">
        <div className="overflow-x-auto">
          <table className="tabel-kartu min-w-full">
            <thead>
              <tr>
                <th className={thRapatClass}>Kode</th>
                <th className={thRapatClass}>Nama</th>
                <th className={thRapatClass}>Sifat</th>
                <th className={thRapatClass}>Bobot awal</th>
                <th className={thRapatClass}>Bobot normal</th>
                <th className={thRapatClass}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.length === 0 ? (
                <tr>
                  <td className={tdClass} colSpan={6}>
                    Belum ada kriteria.
                  </td>
                </tr>
              ) : (
                daftar.map((k) => (
                  <tr key={k.id}>
                    <td
                      className={`${tdRapatClass} font-semibold ${angkaClass}`}
                      data-label="Kode"
                    >
                      {k.kode}
                    </td>
                    <td className={tdRapatClass} data-label="Nama">
                      {k.nama}
                    </td>
                    <td className={tdRapatClass} data-label="Sifat">
                      <SifatBadge sifat={k.sifat} />
                    </td>
                    <td
                      className={`${tdRapatClass} ${angkaClass}`}
                      data-label="Bobot awal"
                    >
                      {formatAngka(k.bobot, 2)}
                    </td>
                    <td className={tdRapatClass} data-label="Bobot normal">
                      <div className="flex items-center gap-3">
                        <span className={angkaClass}>
                          {totalBobot > 0
                            ? formatAngka(k.bobot / totalBobot, 4)
                            : "—"}
                        </span>
                        <span
                          aria-hidden="true"
                          className="block h-2.5 w-20 shrink-0 border border-teks-redup bg-panel md:hidden xl:block"
                        >
                          <span
                            className="block h-full bg-karat"
                            style={{
                              width: `${totalBobot > 0 ? (k.bobot / totalBobot) * 100 : 0}%`,
                            }}
                          />
                        </span>
                      </div>
                    </td>
                    <td
                      className={`${tdRapatClass} sel-aksi`}
                      data-label="Aksi"
                    >
                      <div className="aksi-grid flex flex-wrap gap-2 md:flex-nowrap">
                        <Link
                          href={`/admin/kriteria/${k.id}`}
                          className={btnSecondary}
                        >
                          Ubah
                        </Link>
                        <FormHapus
                          aksi={hapusKriteria}
                          id={k.id}
                          judul="Hapus kriteria?"
                          pesan={`Hapus kriteria ${k.kode} - ${k.nama}? Seluruh nilai warga pada kriteria ini ikut terhapus.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className={`mb-3 ${judulBagianClass}`}>Tambah kriteria</h2>
        <KriteriaForm />
      </Card>
    </>
  );
}
