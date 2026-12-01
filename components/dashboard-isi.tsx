import Link from "next/link";
import { hitungUlangPeriode } from "@/app/actions/periode";
import { GulirKeBagian } from "@/components/gulir-ke-bagian";
import { FormAksi, GrupAksi } from "@/components/form-aksi";
import { SubmitButton } from "@/components/submit-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  Alert,
  angkaClass,
  Badge,
  btnPrimary,
  btnSecondary,
  Card,
  formatAngka,
  judulBagianClass,
  PageHeader,
  selRapatClass,
  StatusBadge,
  tautanClass,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { hitungPeriode, type BarisPeringkat } from "@/lib/services/spk";
import { kelompokkanPerDusun } from "@/lib/kelompok-dusun";

export const dynamic = "force-dynamic";

const BATAS_BARIS = 50;

const kepala = `${thClass} ${selRapatClass}`;
const sel = `${tdClass} ${selRapatClass}`;

/** Satu pos pada lembar rekap; pos "utama" adalah hasil akhirnya */
function PosRekap({
  label,
  nilai,
  catatan,
  utama = false,
}: {
  label: string;
  nilai: string;
  catatan?: string;
  utama?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 lg:flex-col lg:items-start lg:justify-start lg:gap-1 ${
        utama ? "bg-pinus text-panel" : "text-teks"
      }`}
    >
      <dt className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        {catatan ? (
          <span
            className={`block text-xs ${utama ? "text-panel" : "text-teks-redup"}`}
          >
            {catatan}
          </span>
        ) : null}
      </dt>
      <dd className="shrink-0 font-angka text-2xl font-semibold tabular-nums lg:order-first lg:text-3xl">
        {nilai}
      </dd>
    </div>
  );
}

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
          <Link href="/admin/periode" className={tautanClass}>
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
            <GrupAksi>
              <FormAksi aksi={hitungUlangPeriode}>
                <input type="hidden" name="id" value={hasil.periode.id} />
                <SubmitButton teksProses="Menghitung..." className={btnPrimary}>
                  Hitung ulang &amp; simpan
                </SubmitButton>
              </FormAksi>
            </GrupAksi>
          </>
        }
      />

      <dl className="mb-5 grid divide-y divide-garis-halus border-2 border-garis bg-panel lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <PosRekap
          label="Total warga"
          nilai={jumlahWarga.toLocaleString("id-ID")}
        />
        <PosRekap
          label="Ikut perhitungan"
          nilai={hasil.peringkat.length.toLocaleString("id-ID")}
          catatan="lolos filter usia & nilai lengkap"
        />
        <PosRekap
          label="Tereliminasi"
          nilai={hasil.tereliminasi.length.toLocaleString("id-ID")}
          catatan="usia kurang / nilai belum lengkap"
        />
        <PosRekap
          utama
          label="Penerima BLT (sesuai kuota)"
          nilai={jumlahPenerima.toLocaleString("id-ID")}
          catatan={`+ ${jumlahCadangan} cadangan`}
        />
      </dl>

      {hasil.kriteria.length === 0 ? (
        <Alert jenis="peringatan">
          Belum ada kriteria.{" "}
          <Link href="/admin/kriteria" className={tautanClass}>
            Tambahkan kriteria
          </Link>{" "}
          agar perhitungan Weighted Product bisa dijalankan.
        </Alert>
      ) : (
        <>
          <Card className="mb-5">
            <h2 className={`mb-3 ${judulBagianClass}`}>
              Bobot kriteria
            </h2>
            <div className="overflow-x-auto">
              <table className="tabel-bobot w-full">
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
                      <td className={`${tdClass} k-urut ${angkaClass}`}>
                        {k.kode}
                      </td>
                      <td className={`${tdClass} k-nama`}>{k.nama}</td>
                      <td className={`${tdClass} k-sifat`}>
                        <Badge
                          warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                        >
                          {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                        </Badge>
                      </td>
                      <td
                        className={`${tdClass} k-ekstra hidden sm:table-cell ${angkaClass}`}
                      >
                        {formatAngka(k.bobot, 2)}
                      </td>
                      <td className={`${tdClass} k-nilai ${angkaClass}`}>
                        {formatAngka(k.bobotNormal, 4)}
                      </td>
                      <td
                        className={`${tdClass} k-ekstra hidden sm:table-cell ${angkaClass}`}
                      >
                        {formatAngka(k.pangkat, 4)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-strip font-semibold">
                    <td className={`${tdClass} k-nama`} colSpan={3}>
                      Total
                    </td>
                    <td className={`${tdClass} k-ekstra hidden sm:table-cell`} />
                    <td className={`${tdClass} k-nilai ${angkaClass}`}>
                      {formatAngka(
                        hasil.kriteria.reduce(
                          (jumlah, k) => jumlah + k.bobotNormal,
                          0,
                        ),
                        4,
                      )}
                    </td>
                    <td className={`${tdClass} k-ekstra hidden sm:table-cell`}>
                      —
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          {/* Tujuan menu sidebar "Hasil Perankingan" */}
          <div id="peringkat" className="scroll-mt-20 lg:scroll-mt-6">
            {kelompok.length > 1 ? (
              <nav
                aria-label="Lompat ke peringkat dusun"
                className="mb-3 flex flex-wrap items-center gap-2"
              >
                <span className="mr-1 text-sm font-semibold text-teks">
                  Lompat ke
                </span>
                {kelompok.map((grup) => (
                  <a
                    key={grup.dusunId}
                    href={`#dusun-${grup.dusunId}`}
                    className={btnSecondary}
                  >
                    {grup.dusunNama}
                  </a>
                ))}
              </nav>
            ) : null}
            {kelompok.map((grup) => {
              const tampil = semua
                ? grup.baris
                : grup.baris.slice(0, batasBaris(grup.baris));
              return (
                <div
                  key={grup.dusunId}
                  id={`dusun-${grup.dusunId}`}
                  className="mb-5 scroll-mt-20 lg:scroll-mt-6"
                >
                  <Card>
                    <h2 className={`mb-3 ${judulBagianClass}`}>
                      Peringkat {grup.dusunNama}{" "}
                      <span className="font-ui text-sm font-normal text-teks-redup">
                        ({grup.baris.length} warga)
                      </span>
                    </h2>
                    {grup.baris.length === 0 ? (
                      <p className="text-sm text-teks-redup">
                        Belum ada warga yang ikut perhitungan.
                      </p>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="tabel-peringkat tabel-hitung w-full">
                            <thead>
                              <tr>
                                <th className={kepala}>#</th>
                                <th className={kepala}>NIK</th>
                                <th className={kepala}>Nama</th>
                                <th className={kepala}>Usia</th>
                                <th className={kepala}>Vektor S</th>
                                <th className={kepala}>Vektor V</th>
                                <th className={kepala}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tampil.map((b, i) => {
                                const berikut = tampil[i + 1];
                                const gantiStatus =
                                  berikut !== undefined &&
                                  berikut.status !== b.status;
                                return (
                                  <tr
                                    key={b.wargaId}
                                    className={
                                      gantiStatus ? "batas-status" : undefined
                                    }
                                  >
                                    <td
                                      className={`${sel} k-urut font-semibold ${angkaClass}`}
                                    >
                                      {b.peringkatDusun}
                                    </td>
                                    <td
                                      className={`${sel} k-nik whitespace-nowrap text-xs ${angkaClass}`}
                                    >
                                      {b.nik}
                                    </td>
                                    <td
                                      className={`${sel} k-nama font-semibold`}
                                    >
                                      {b.nama}
                                    </td>
                                    <td
                                      className={`${sel} k-usia ${angkaClass}`}
                                    >
                                      {b.usia}
                                    </td>
                                    <td className={`${sel} k-s ${angkaClass}`}>
                                      {formatAngka(b.vektorS, 6)}
                                    </td>
                                    <td
                                      className={`${sel} k-nilai ${angkaClass}`}
                                    >
                                      {formatAngka(b.vektorV, 6)}
                                    </td>
                                    <td className={`${sel} k-status`}>
                                      <StatusBadge cap status={b.status} />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {!semua &&
                        grup.baris.length > batasBaris(grup.baris) ? (
                          <p className="mt-3 text-sm text-teks-redup">
                            Menampilkan {batasBaris(grup.baris)} dari{" "}
                            {grup.baris.length} warga.
                          </p>
                        ) : null}
                      </>
                    )}
                  </Card>
                </div>
              );
            })}
            <GulirKeBagian id="peringkat" />
          </div>

          <Card>
            <h2 className={`mb-3 ${judulBagianClass}`}>
              Warga tidak diikutkan dalam perhitungan (
              {hasil.tereliminasi.length})
            </h2>
            {hasil.tereliminasi.length === 0 ? (
              <p className="text-sm text-teks-redup">
                Semua warga memenuhi syarat.
              </p>
            ) : (
              <>
                <div className="max-h-96 overflow-auto">
                  <table className="tabel-eliminasi w-full">
                    <thead>
                      <tr>
                        <th className={kepala}>NIK</th>
                        <th className={kepala}>Nama</th>
                        <th className={kepala}>Dusun</th>
                        <th className={kepala}>Alasan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tereliminasiTampil.map((t) => (
                        <tr key={t.wargaId}>
                          <td
                            className={`${sel} k-nik text-xs ${angkaClass}`}
                          >
                            {t.nik}
                          </td>
                          <td className={`${sel} k-nama`}>
                            <Link
                              href={`/admin/warga/${t.wargaId}`}
                              className={`inline-flex min-h-11 items-center md:min-h-0 ${tautanClass}`}
                            >
                              {t.nama}
                            </Link>
                          </td>
                          <td className={`${sel} k-dusun`}>{t.dusunNama}</td>
                          <td className={`${sel} k-alasan`}>{t.alasan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!semua && hasil.tereliminasi.length > BATAS_BARIS ? (
                  <p className="mt-3 text-sm text-teks-redup">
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
