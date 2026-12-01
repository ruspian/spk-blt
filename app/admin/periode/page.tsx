import Link from "next/link";
import {
  aktifkanPeriode,
  hapusPeriode,
  hitungUlangPeriode,
  publikasikanPeriode,
} from "@/app/actions/periode";
import { ConfirmButton } from "@/components/confirm-button";
import { PeriodeForm, type KuotaAwal } from "@/components/periode-form";
import {
  Alert,
  Badge,
  btnDanger,
  btnSecondary,
  Card,
  PageHeader,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia, formatTanggalIso } from "@/lib/age";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const KUOTA_USULAN: ReadonlyArray<number> = [3, 3, 4, 4];
const CADANGAN_USULAN = 2; // usulan awal jumlah cadangan per dusun

export default async function PeriodePage() {
  const [daftarPeriode, dusun] = await Promise.all([
    prisma.periode.findMany({
      orderBy: [{ tahun: "desc" }, { createdAt: "desc" }],
    }),
    prisma.dusun.findMany({
      orderBy: { urutan: "asc" },
      select: { id: true, nama: true },
    }),
  ]);

  const hariIni = new Date();

  // Usulan awal periode
  const kuotaAwal: Record<string, KuotaAwal> = {};
  dusun.forEach((d, index) => {
    kuotaAwal[d.id] = {
      kuota: KUOTA_USULAN[index] ?? 0,
      cadangan: CADANGAN_USULAN,
    };
  });

  return (
    <>
      <PageHeader
        judul="Periode Penyaluran & Kuota"
        deskripsi="Satu periode aktif dipakai untuk perhitungan otomatis. Hasil baru tampil di halaman publik setelah periode dipublikasikan."
      />

      <Card className="mb-5">
        {daftarPeriode.length === 0 ? (
          <Alert jenis="info">
            Belum ada periode. Buat periode pertama di bawah.
          </Alert>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabel-kartu min-w-full">
              <thead>
                <tr>
                  <th className={thClass}>Periode</th>
                  <th className={thClass}>Acuan usia</th>
                  <th className={thClass}>Min. usia</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftarPeriode.map((p) => (
                  <tr key={p.id}>
                    <td className={tdClass} data-label="Periode">
                      <div className="min-w-0">
                        <p className="font-medium">{p.nama}</p>
                        <p className="text-xs text-slate-500">
                          Tahun {p.tahun}
                        </p>
                      </div>
                    </td>
                    <td className={tdClass} data-label="Acuan usia">
                      {formatTanggalIndonesia(p.tanggalAcuan)}
                    </td>
                    <td className={tdClass} data-label="Min. usia">
                      {p.usiaMinimal} th
                    </td>
                    <td className={tdClass} data-label="Status">
                      <div className="flex flex-wrap justify-end gap-1 md:justify-start">
                        {p.aktif ? (
                          <Badge warna="emerald">Aktif</Badge>
                        ) : (
                          <Badge>Tidak aktif</Badge>
                        )}
                        {p.dipublikasikan ? (
                          <Badge warna="sky">Dipublikasikan</Badge>
                        ) : (
                          <Badge warna="amber">Draft</Badge>
                        )}
                      </div>
                    </td>
                    <td
                      className={`${tdClass} sel-aksi md:min-w-[18rem]`}
                      data-label="Aksi"
                    >
                      <div className="aksi-grid flex flex-wrap gap-2">
                        {!p.aktif ? (
                          <form action={aktifkanPeriode}>
                            <input type="hidden" name="id" value={p.id} />
                            <ConfirmButton
                              className={btnSecondary}
                              teksProses="Mengaktifkan..."
                            >
                              Aktifkan
                            </ConfirmButton>
                          </form>
                        ) : null}
                        <form action={publikasikanPeriode}>
                          <input type="hidden" name="id" value={p.id} />
                          <input
                            type="hidden"
                            name="tampilkan"
                            value={p.dipublikasikan ? "0" : "1"}
                          />
                          <ConfirmButton
                            className={btnSecondary}
                            teksProses="Memproses..."
                          >
                            {p.dipublikasikan ? "Sembunyikan" : "Publikasikan"}
                          </ConfirmButton>
                        </form>
                        <form action={hitungUlangPeriode}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton
                            className={btnSecondary}
                            teksProses="Menghitung..."
                          >
                            Hitung ulang
                          </ConfirmButton>
                        </form>
                        <Link
                          href={`/admin/laporan/${p.id}`}
                          className={btnSecondary}
                        >
                          Laporan PDF
                        </Link>
                        <Link
                          href={`/admin/periode/${p.id}`}
                          className={btnSecondary}
                        >
                          Ubah
                        </Link>
                        <form action={hapusPeriode}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton
                            judul="Hapus periode?"
                            pesan={`Hapus periode "${p.nama}" beserta seluruh hasil perhitungannya?`}
                            className={btnDanger}
                          >
                            Hapus
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Buat periode baru
        </h2>
        <PeriodeForm
          dusun={dusun}
          awal={{
            nama: "",
            tahun: hariIni.getUTCFullYear(),
            tanggalAcuan: formatTanggalIso(hariIni),
            usiaMinimal: 40,
            kuota: kuotaAwal,
          }}
        />
      </Card>
    </>
  );
}
