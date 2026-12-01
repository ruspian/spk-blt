import Link from "next/link";
import { hapusKriteria } from "@/app/actions/kriteria";
import { ConfirmButton } from "@/components/confirm-button";
import { KriteriaForm } from "@/components/kriteria-form";
import {
  Badge,
  btnDanger,
  btnSecondary,
  Card,
  formatAngka,
  PageHeader,
  tdClass,
  thClass,
} from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function KriteriaPage() {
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

      <Card className="mb-5">
        <div className="overflow-x-auto">
          <table className="tabel-kartu min-w-full">
            <thead>
              <tr>
                <th className={thClass}>Kode</th>
                <th className={thClass}>Nama</th>
                <th className={thClass}>Sifat</th>
                <th className={thClass}>Bobot awal</th>
                <th className={thClass}>Bobot normal</th>
                <th className={thClass}>Aksi</th>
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
                    <td className={`${tdClass} font-medium`} data-label="Kode">
                      {k.kode}
                    </td>
                    <td className={tdClass} data-label="Nama">
                      {k.nama}
                    </td>
                    <td className={tdClass} data-label="Sifat">
                      <Badge
                        warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                      >
                        {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                      </Badge>
                    </td>
                    <td className={tdClass} data-label="Bobot awal">
                      {formatAngka(k.bobot, 2)}
                    </td>
                    <td className={tdClass} data-label="Bobot normal">
                      {totalBobot > 0
                        ? formatAngka(k.bobot / totalBobot, 4)
                        : "—"}
                    </td>
                    <td className={`${tdClass} sel-aksi`} data-label="Aksi">
                      <div className="aksi-grid flex flex-wrap gap-2 md:flex-nowrap">
                        <Link
                          href={`/admin/kriteria/${k.id}`}
                          className={btnSecondary}
                        >
                          Ubah
                        </Link>
                        <form action={hapusKriteria}>
                          <input type="hidden" name="id" value={k.id} />
                          <ConfirmButton
                            judul="Hapus kriteria?"
                            pesan={`Hapus kriteria ${k.kode} - ${k.nama}? Seluruh nilai warga pada kriteria ini ikut terhapus.`}
                            className={btnDanger}
                          >
                            Hapus
                          </ConfirmButton>
                        </form>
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
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Tambah kriteria baru
        </h2>
        <KriteriaForm />
      </Card>
    </>
  );
}
