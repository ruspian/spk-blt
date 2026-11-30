import Link from "next/link";
import { hitungUlangPeriode } from "@/app/actions/periode";
import { GulirKeBagian } from "@/components/gulir-ke-bagian";
import { SubmitButton } from "@/components/submit-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  Alert,
  Badge,
  btnPrimary,
  btnSecondary,
  Card,
  formatAngka,
  PageHeader,
  StatTile,
  StatusBadge,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { hitungPeriode, type BarisPeringkat } from "@/lib/services/spk";
import { kelompokkanPerDusun } from "@/lib/kelompok-dusun";

export const dynamic = "force-dynamic";

const BATAS_BARIS = 50;

export default async function DashboardIsi({ semua }: { semua: boolean }) {
  const periodeAktif = await prisma.periode.findFirst({
    where: { aktif: true },
  });

  if (!periodeAktif) {
    return (
      <>
        <PageHeader judul="Ringkasan" />
        <Alert jenis="peringatan">
          Belum ada periode aktif.{" "}
          <Link href="/admin/periode" className="font-semibold underline">
            Buat atau aktifkan periode penyaluran
          </Link>{" "}
          untuk melihat hasil perankingan.
        </Alert>
      </>
    );
  }
  const [hasil, daftarDusun, jumlahWarga] = await Promise.all([
    hitungPeriode(periodeAktif.id),
    prisma.dusun.findMany({
      orderBy: { urutan: "asc" },
      select: { id: true, nama: true },
    }),
    prisma.warga.count(),
  ]);

  if (!hasil) {
    return (
      <>
        <PageHeader judul="Ringkasan" />
        <Alert jenis="error">
          Periode aktif tidak ditemukan. Muat ulang halaman.
        </Alert>
      </>
    );
  }

  const kelompok = kelompokkanPerDusun(hasil.peringkat, daftarDusun);
  const batasBaris = (baris: ReadonlyArray<BarisPeringkat>): number => {
    const penting = baris.filter((b) => b.status !== "TIDAK_LAYAK").length;
    return Math.max(BATAS_BARIS, penting);
  };
  const adaYangDiringkas =
    kelompok.some((g) => g.baris.length > batasBaris(g.baris)) ||
    hasil.tereliminasi.length > BATAS_BARIS;
  const bisaDiringkas =
    kelompok.some((g) => g.baris.length > BATAS_BARIS) ||
    hasil.tereliminasi.length > BATAS_BARIS;
  const tereliminasiTampil = semua
    ? hasil.tereliminasi
    : hasil.tereliminasi.slice(0, BATAS_BARIS);
  const jumlahPenerima = hasil.peringkat.filter(
    (p) => p.status === "SANGAT_LAYAK",
  ).length;
  const jumlahCadangan = hasil.peringkat.filter(
    (p) => p.status === "LAYAK",
  ).length;

  return (
    <>
      <PageHeader
        judul="Ringkasan"
        deskripsi={`Periode aktif: ${hasil.periode.nama} (acuan usia ${formatTanggalIndonesia(hasil.periode.tanggalAcuan)}, minimal ${hasil.periode.usiaMinimal} tahun).`}
        aksi={
          <>
            <Link href="/admin/periode" className={btnSecondary}>
              Kelola periode
            </Link>
            <Link
              href={`/admin/laporan/${hasil.periode.id}`}
              className={btnSecondary}
            >
              Laporan PDF
            </Link>
            <form action={hitungUlangPeriode}>
              <input type="hidden" name="id" value={hasil.periode.id} />
              <SubmitButton teksProses="Menghitung..." className={btnPrimary}>
                Hitung ulang &amp; simpan
              </SubmitButton>
            </form>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Total warga"
          nilai={jumlahWarga.toLocaleString("id-ID")}
        />
        <StatTile
          label="Ikut perhitungan"
          nilai={hasil.peringkat.length.toLocaleString("id-ID")}
          catatan="lolos filter usia & nilai lengkap"
        />
        <StatTile
          label="Tereliminasi"
          nilai={hasil.tereliminasi.length.toLocaleString("id-ID")}
          catatan="usia kurang / nilai belum lengkap"
        />
        <StatTile
          label="Penerima BLT (sesuai kuota)"
          nilai={jumlahPenerima.toLocaleString("id-ID")}
          catatan={`+ ${jumlahCadangan} cadangan`}
        />
      </div>

      {hasil.kriteria.length === 0 ? (
        <Alert jenis="peringatan">
          Belum ada kriteria.{" "}
          <Link href="/admin/kriteria" className="font-semibold underline">
            Tambahkan kriteria
          </Link>{" "}
          agar perhitungan Weighted Product bisa dijalankan.
        </Alert>
      ) : (
        <>
          <Card className="mb-5">
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Bobot kriteria
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr>
                    <th className={thClass}>Kode</th>
                    <th className={thClass}>Kriteria</th>
                    <th className={thClass}>Sifat</th>
                    <th className={`${thClass} hidden sm:table-cell`}>
                      Bobot awal
                    </th>
                    <th className={thClass}>W normal</th>
                    <th className={`${thClass} hidden sm:table-cell`}>
                      Pangkat
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {hasil.kriteria.map((k) => (
                    <tr key={k.id}>
                      <td className={tdClass}>{k.kode}</td>
                      <td className={tdClass}>{k.nama}</td>
                      <td className={tdClass}>
                        <Badge
                          warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                        >
                          {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                        </Badge>
                      </td>
                      <td className={`${tdClass} hidden sm:table-cell`}>
                        {formatAngka(k.bobot, 2)}
                      </td>
                      <td className={tdClass}>
                        {formatAngka(k.bobotNormal, 4)}
                      </td>
                      <td className={`${tdClass} hidden sm:table-cell`}>
                        {formatAngka(k.pangkat, 4)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold">
                    <td className={tdClass} colSpan={3}>
                      Total
                    </td>
                    <td className={`${tdClass} hidden sm:table-cell`} />
                    <td className={tdClass}>
                      {formatAngka(
                        hasil.kriteria.reduce(
                          (jumlah, k) => jumlah + k.bobotNormal,
                          0,
                        ),
                        4,
                      )}
                    </td>
                    <td className={`${tdClass} hidden sm:table-cell`}>—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          {/* Tujuan menu sidebar "Hasil Perankingan" */}
          <div id="peringkat" className="scroll-mt-20 lg:scroll-mt-6">
            {kelompok.map((grup) => (
              <Card key={grup.dusunId} className="mb-5">
                <h2 className="mb-3 text-base font-semibold text-slate-900">
                  Peringkat {grup.dusunNama}{" "}
                  <span className="text-sm font-normal text-slate-500">
                    ({grup.baris.length} warga)
                  </span>
                </h2>
                {grup.baris.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Belum ada warga yang ikut perhitungan.
                  </p>
                ) : (
                  <>
                    <p className="mb-2 text-xs text-slate-500 md:hidden">
                      Geser tabel ke samping untuk melihat kolom lain →
                    </p>
                    <div className="overflow-x-auto">
                      <table className="min-w-176">
                        <thead>
                          <tr>
                            <th className={thClass}>#</th>
                            <th className={thClass}>NIK</th>
                            <th className={`${thClass} min-w-44`}>Nama</th>
                            <th className={thClass}>Usia</th>
                            <th className={thClass}>Vektor S</th>
                            <th className={thClass}>Vektor V</th>
                            <th className={thClass}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(semua
                            ? grup.baris
                            : grup.baris.slice(0, batasBaris(grup.baris))
                          ).map((b) => (
                            <tr key={b.wargaId}>
                              <td className={tdClass}>{b.peringkatDusun}</td>
                              <td className={`${tdClass} font-mono text-xs`}>
                                {b.nik}
                              </td>
                              <td className={tdClass}>{b.nama}</td>
                              <td className={tdClass}>{b.usia}</td>
                              <td className={tdClass}>
                                {formatAngka(b.vektorS, 6)}
                              </td>
                              <td className={tdClass}>
                                {formatAngka(b.vektorV, 6)}
                              </td>
                              <td className={tdClass}>
                                <StatusBadge status={b.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {!semua && grup.baris.length > batasBaris(grup.baris) ? (
                      <p className="mt-3 text-xs text-slate-500">
                        Menampilkan {batasBaris(grup.baris)} dari{" "}
                        {grup.baris.length} warga.
                      </p>
                    ) : null}
                  </>
                )}
              </Card>
            ))}
            <GulirKeBagian id="peringkat" />
          </div>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Warga tidak diikutkan dalam perhitungan (
              {hasil.tereliminasi.length})
            </h2>
            {hasil.tereliminasi.length === 0 ? (
              <p className="text-sm text-slate-500">
                Semua warga memenuhi syarat.
              </p>
            ) : (
              <>
                <p className="mb-2 text-xs text-slate-500 md:hidden">
                  Geser tabel ke samping untuk melihat kolom lain →
                </p>
                <div className="max-h-96 overflow-auto">
                  <table className="min-w-136">
                    <thead>
                      <tr>
                        <th className={thClass}>NIK</th>
                        <th className={`${thClass} min-w-44`}>Nama</th>
                        <th className={thClass}>Dusun</th>
                        <th className={thClass}>Alasan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tereliminasiTampil.map((t) => (
                        <tr key={t.wargaId}>
                          <td className={`${tdClass} font-mono text-xs`}>
                            {t.nik}
                          </td>
                          <td className={tdClass}>
                            <Link
                              href={`/admin/warga/${t.wargaId}`}
                              className="text-emerald-700 hover:underline"
                            >
                              {t.nama}
                            </Link>
                          </td>
                          <td className={tdClass}>{t.dusunNama}</td>
                          <td className={tdClass}>{t.alasan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!semua && hasil.tereliminasi.length > BATAS_BARIS ? (
                  <p className="mt-3 text-xs text-slate-500">
                    Menampilkan {BATAS_BARIS} dari {hasil.tereliminasi.length}{" "}
                    warga.
                  </p>
                ) : null}
              </>
            )}
          </Card>

          {adaYangDiringkas && !semua ? (
            <div className="mt-5 flex justify-center">
              <TautanMuat href="/admin?semua=1" className={btnSecondary}>
                Tampilkan semua baris
              </TautanMuat>
            </div>
          ) : null}
          {semua && bisaDiringkas ? (
            <div className="mt-5 flex justify-center">
              <TautanMuat href="/admin" className={btnSecondary}>
                Tampilkan ringkas
              </TautanMuat>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
