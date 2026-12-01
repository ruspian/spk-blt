import Link from "next/link";
import {
  aktifkanPeriode,
  hapusPeriode,
  hitungUlangPeriode,
  publikasikanPeriode,
} from "@/app/actions/periode";
import { ConfirmButton } from "@/components/confirm-button";
import { FormAksi, GrupAksi } from "@/components/form-aksi";
import { FormHapus } from "@/components/form-hapus";
import { PeringatanHitung } from "@/components/peringatan-hitung";
import { PeriodeForm, type KuotaAwal } from "@/components/periode-form";
import {
  Alert,
  Badge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  Card,
  judulBagianClass,
  PageHeader,
} from "@/components/ui";
import { formatTanggalIndonesia, formatTanggalIso } from "@/lib/age";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const KUOTA_USULAN: ReadonlyArray<number> = [3, 3, 4, 4];
const CADANGAN_USULAN = 2; // usulan awal jumlah cadangan per dusun

export default async function PeriodePage({
  searchParams,
}: {
  searchParams: Promise<{ hitung?: string }>;
}) {
  const { hitung } = await searchParams;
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

      {hitung === "gagal" ? <PeringatanHitung /> : null}

      <Card className="mb-5">
        {daftarPeriode.length === 0 ? (
          <Alert jenis="info">
            Belum ada periode. Buat periode pertama di bawah.
          </Alert>
        ) : (
          <ul className="divide-y divide-garis-halus">
            {daftarPeriode.map((p) => (
              <li
                key={p.id}
                // Periode aktif ditandai garis hijau di sisi kiri
                className={`py-4 first:pt-0 last:pb-0 ${
                  p.aktif ? "border-l-4 border-l-pinus pl-3 sm:pl-4" : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0">
                    <h2 className={`wrap-break-word ${judulBagianClass}`}>
                      {p.nama}
                    </h2>
                    <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <div className="flex gap-1.5">
                        <dt className="text-teks-redup">Tahun</dt>
                        <dd className="font-angka">{p.tahun}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt className="text-teks-redup">Acuan usia</dt>
                        <dd>{formatTanggalIndonesia(p.tanggalAcuan)}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt className="text-teks-redup">Min. usia</dt>
                        <dd>{p.usiaMinimal} th</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="flex flex-wrap gap-1">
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
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                  <GrupAksi>
                    {!p.aktif ? (
                      <FormAksi aksi={aktifkanPeriode}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton
                          className={`${btnSecondary} col-span-2`}
                          teksProses="Mengaktifkan..."
                        >
                          Aktifkan
                        </ConfirmButton>
                      </FormAksi>
                    ) : null}
                    <FormAksi aksi={publikasikanPeriode}>
                      <input type="hidden" name="id" value={p.id} />
                      <input
                        type="hidden"
                        name="tampilkan"
                        value={p.dipublikasikan ? "0" : "1"}
                      />
                      <ConfirmButton
                        // Hanya langkah lanjutan periode aktif yang ditonjolkan
                        className={
                          p.aktif && !p.dipublikasikan
                            ? btnPrimary
                            : btnSecondary
                        }
                        teksProses="Memproses..."
                      >
                        {p.dipublikasikan ? "Sembunyikan" : "Publikasikan"}
                      </ConfirmButton>
                    </FormAksi>
                    <FormAksi aksi={hitungUlangPeriode}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton
                        className={btnSecondary}
                        teksProses="Menghitung..."
                      >
                        Hitung ulang
                      </ConfirmButton>
                    </FormAksi>
                  </GrupAksi>
                  <Link href={`/admin/laporan/${p.id}`} className={btnSecondary}>
                    Laporan PDF
                  </Link>
                  <Link href={`/admin/periode/${p.id}`} className={btnSecondary}>
                    Ubah
                  </Link>
                  <FormHapus
                    aksi={hapusPeriode}
                    id={p.id}
                    judul="Hapus periode?"
                    pesan={`Hapus periode "${p.nama}" beserta seluruh hasil perhitungannya?`}
                    className="col-span-2 sm:ml-auto"
                    classTombol={`${btnDanger} w-full`}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className={`mb-3 ${judulBagianClass}`}>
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
