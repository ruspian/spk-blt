import Link from "next/link";
import { hapusKriteria } from "@/app/actions/kriteria";
import { FormHapus } from "@/components/form-hapus";
import { KriteriaForm } from "@/components/kriteria-form";
import { PeringatanHitung } from "@/components/peringatan-hitung";
import {
  angkaClass,
  Badge,
  btnSecondary,
  Card,
  formatAngka,
  judulBagianClass,
  PageHeader,
  selRapatClass,
  tdClass,
  thClass,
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
                <th className={`${thClass} ${selRapatClass}`}>Kode</th>
                <th className={`${thClass} ${selRapatClass}`}>Nama</th>
                <th className={`${thClass} ${selRapatClass}`}>Sifat</th>
                <th className={`${thClass} ${selRapatClass}`}>Bobot awal</th>
                <th className={`${thClass} ${selRapatClass}`}>Bobot normal</th>
                <th className={`${thClass} ${selRapatClass}`}>Aksi</th>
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
                      className={`${tdClass} ${selRapatClass} font-semibold ${angkaClass}`}
                      data-label="Kode"
                    >
                      {k.kode}
                    </td>
                    <td
                      className={`${tdClass} ${selRapatClass}`}
                      data-label="Nama"
                    >
                      {k.nama}
                    </td>
                    <td
                      className={`${tdClass} ${selRapatClass}`}
                      data-label="Sifat"
                    >
                      <Badge
                        warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                      >
                        {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                      </Badge>
                    </td>
                    <td
                      className={`${tdClass} ${selRapatClass} ${angkaClass}`}
                      data-label="Bobot awal"
                    >
                      {formatAngka(k.bobot, 2)}
                    </td>
                    <td
                      className={`${tdClass} ${selRapatClass}`}
                      data-label="Bobot normal"
                    >
                      <div className="flex items-center gap-3">
                        <span className={angkaClass}>
                          {totalBobot > 0
                            ? formatAngka(k.bobot / totalBobot, 4)
                            : "—"}
                        </span>
                        {/* Batang = porsi bobot kriteria ini dari seluruh bobot */}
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
                      className={`${tdClass} ${selRapatClass} sel-aksi`}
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
        <h2 className={`mb-3 ${judulBagianClass}`}>
          Tambah kriteria baru
        </h2>
        <KriteriaForm />
      </Card>
    </>
  );
}
