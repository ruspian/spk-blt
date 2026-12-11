import Link from "next/link";
import {
  LuFileUser,
  LuUserRoundCheck,
  LuUserRoundMinus,
  LuUsers,
} from "react-icons/lu";
import { hitungUlangPeriode } from "@/app/actions/periode";
import { FormAksi, GrupAksi } from "@/components/form-aksi";
import { GulirKeBagian } from "@/components/gulir-ke-bagian";
import { SubmitButton } from "@/components/submit-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  Alert,
  angkaClass,
  btnPrimary,
  btnSecondary,
  Card,
  formatAngka,
  judulBagianClass,
  PageHeader,
  SifatBadge,
  StatusBadge,
  tautanClass,
  tdClass,
  tdRapatClass,
  thClass,
  thRapatClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { BATAS_BARIS_RINGKAS, batasBarisTampil } from "@/lib/batas-baris";
import { kelompokkanPerDusun } from "@/lib/kelompok-dusun";
import { adaBatasStatus } from "@/lib/peringkat";
import { prisma } from "@/lib/prisma";
import { hitungPeriode } from "@/lib/services/spk";
import type { KelompokDusun } from "@/types/admin";
import type { BarisPeringkat, HasilPerhitunganPeriode } from "@/types/spk";
import PosRekap from "./rekap";

export const dynamic = "force-dynamic";

// Baris yang ditampilkan untuk satu dusun pada tampilan ringkas: penerima dan
// cadangan tidak pernah terpotong.
function batasBarisDusun(baris: ReadonlyArray<BarisPeringkat>): number {
  const penting = baris.filter((b) => b.status !== "TIDAK_LAYAK").length;
  return batasBarisTampil(penting);
}

function RekapDashboard({
  jumlahWarga,
  hasil,
}: {
  jumlahWarga: number;
  hasil: HasilPerhitunganPeriode;
}) {
  const jumlahPenerima = hasil.peringkat.filter(
    (p) => p.status === "SANGAT_LAYAK",
  ).length;
  const jumlahCadangan = hasil.peringkat.filter(
    (p) => p.status === "LAYAK",
  ).length;

  return (
    <dl className="mb-5 grid divide-y divide-garis-halus border-2 border-garis bg-panel lg:grid-cols-4 lg:divide-x lg:divide-y-0">
      <PosRekap
        label="Total warga"
        nilai={jumlahWarga.toLocaleString("id-ID")}
        icon={<LuUsers />}
      />
      <PosRekap
        label="Ikut perhitungan"
        nilai={hasil.peringkat.length.toLocaleString("id-ID")}
        catatan="lolos filter usia & nilai lengkap"
        icon={<LuUserRoundCheck />}
      />
      <PosRekap
        label="Tereliminasi"
        nilai={hasil.tereliminasi.length.toLocaleString("id-ID")}
        catatan="usia kurang / nilai belum lengkap"
        icon={<LuUserRoundMinus />}
      />
      <PosRekap
        utama
        label="Penerima BLT"
        nilai={jumlahPenerima.toLocaleString("id-ID")}
        catatan={`+ ${jumlahCadangan} cadangan`}
        icon={<LuFileUser />}
      />
    </dl>
  );
}

function TabelBobotKriteria({
  kriteria,
}: {
  kriteria: HasilPerhitunganPeriode["kriteria"];
}) {
  const totalBobotNormal = kriteria.reduce(
    (jumlah, k) => jumlah + k.bobotNormal,
    0,
  );

  return (
    <Card className="mb-5">
      <h2 className={`mb-3 ${judulBagianClass}`}>Bobot kriteria</h2>
      <div className="overflow-x-auto">
        <table className="tabel-bobot w-full">
          <thead>
            <tr>
              <th className={thClass}>Kode</th>
              <th className={thClass}>Kriteria</th>
              <th className={thClass}>Sifat</th>
              <th className={`${thClass} hidden sm:table-cell`}>Bobot awal</th>
              <th className={thClass}>W normal</th>
              <th className={`${thClass} hidden sm:table-cell`}>Pangkat</th>
            </tr>
          </thead>
          <tbody>
            {kriteria.map((k) => (
              <tr key={k.id}>
                <td className={`${tdClass} k-urut ${angkaClass}`}>{k.kode}</td>
                <td className={`${tdClass} k-nama`}>{k.nama}</td>
                <td className={`${tdClass} k-sifat`}>
                  <SifatBadge sifat={k.sifat} />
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
                {formatAngka(totalBobotNormal, 4)}
              </td>
              <td className={`${tdClass} k-ekstra hidden sm:table-cell`}>—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function PeringkatDusun({
  grup,
  semua,
}: {
  grup: KelompokDusun;
  semua: boolean;
}) {
  const batas = batasBarisDusun(grup.baris);
  const tampil = semua ? grup.baris : grup.baris.slice(0, batas);

  return (
    <div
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
                    <th className={thRapatClass}>#</th>
                    <th className={thRapatClass}>NIK</th>
                    <th className={thRapatClass}>Nama</th>
                    <th className={thRapatClass}>Usia</th>
                    <th className={thRapatClass}>Vektor S</th>
                    <th className={thRapatClass}>Vektor V</th>
                    <th className={thRapatClass}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tampil.map((b, i) => (
                    <tr
                      key={b.wargaId}
                      className={
                        adaBatasStatus(tampil, i) ? "batas-status" : undefined
                      }
                    >
                      <td
                        className={`${tdRapatClass} k-urut font-semibold ${angkaClass}`}
                      >
                        {b.peringkatDusun}
                      </td>
                      <td
                        className={`${tdRapatClass} k-nik whitespace-nowrap text-xs ${angkaClass}`}
                      >
                        {b.nik}
                      </td>
                      <td className={`${tdRapatClass} k-nama font-semibold`}>
                        {b.nama}
                      </td>
                      <td className={`${tdRapatClass} k-usia ${angkaClass}`}>
                        {b.usia}
                      </td>
                      <td className={`${tdRapatClass} k-s ${angkaClass}`}>
                        {formatAngka(b.vektorS, 6)}
                      </td>
                      <td className={`${tdRapatClass} k-nilai ${angkaClass}`}>
                        {formatAngka(b.vektorV, 6)}
                      </td>
                      <td className={`${tdRapatClass} k-status`}>
                        <StatusBadge cap status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!semua && grup.baris.length > batas ? (
              <p className="mt-3 text-sm text-teks-redup">
                Menampilkan {batas} dari {grup.baris.length} warga.
              </p>
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}

function TabelTereliminasi({
  daftar,
  semua,
}: {
  daftar: HasilPerhitunganPeriode["tereliminasi"];
  semua: boolean;
}) {
  const tampil = semua ? daftar : daftar.slice(0, BATAS_BARIS_RINGKAS);

  return (
    <Card>
      <h2 className={`mb-3 ${judulBagianClass}`}>
        Warga tidak diikutkan dalam perhitungan ({daftar.length})
      </h2>
      {daftar.length === 0 ? (
        <p className="text-sm text-teks-redup">Semua warga memenuhi syarat.</p>
      ) : (
        <>
          <div className="max-h-96 overflow-auto">
            <table className="tabel-eliminasi w-full">
              <thead>
                <tr>
                  <th className={thRapatClass}>NIK</th>
                  <th className={thRapatClass}>Nama</th>
                  <th className={thRapatClass}>Dusun</th>
                  <th className={thRapatClass}>Alasan</th>
                </tr>
              </thead>
              <tbody>
                {tampil.map((t) => (
                  <tr key={t.wargaId}>
                    <td
                      className={`${tdRapatClass} k-nik text-xs ${angkaClass}`}
                    >
                      {t.nik}
                    </td>
                    <td className={`${tdRapatClass} k-nama`}>
                      <Link
                        href={`/admin/warga/${t.wargaId}`}
                        className={`inline-flex min-h-11 items-center md:min-h-0 ${tautanClass}`}
                      >
                        {t.nama}
                      </Link>
                    </td>
                    <td className={`${tdRapatClass} k-dusun`}>{t.dusunNama}</td>
                    <td className={`${tdRapatClass} k-alasan`}>{t.alasan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!semua && daftar.length > BATAS_BARIS_RINGKAS ? (
            <p className="mt-3 text-sm text-teks-redup">
              Menampilkan {BATAS_BARIS_RINGKAS} dari {daftar.length} warga.
            </p>
          ) : null}
        </>
      )}
    </Card>
  );
}

function NavigasiDusun({
  kelompok,
}: {
  kelompok: ReadonlyArray<KelompokDusun>;
}) {
  if (kelompok.length <= 1) return null;
  return (
    <nav
      aria-label="Lompat ke peringkat dusun"
      className="mb-3 flex flex-wrap items-center gap-2"
    >
      <span className="mr-1 text-sm font-semibold text-teks">Lompat ke</span>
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
  const adaYangDiringkas =
    kelompok.some((g) => g.baris.length > batasBarisDusun(g.baris)) ||
    hasil.tereliminasi.length > BATAS_BARIS_RINGKAS;
  const bisaDiringkas =
    kelompok.some((g) => g.baris.length > BATAS_BARIS_RINGKAS) ||
    hasil.tereliminasi.length > BATAS_BARIS_RINGKAS;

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

      <RekapDashboard jumlahWarga={jumlahWarga} hasil={hasil} />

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
          <TabelBobotKriteria kriteria={hasil.kriteria} />

          <div id="peringkat" className="scroll-mt-20 lg:scroll-mt-6">
            <NavigasiDusun kelompok={kelompok} />
            {kelompok.map((grup) => (
              <PeringkatDusun key={grup.dusunId} grup={grup} semua={semua} />
            ))}
            <GulirKeBagian id="peringkat" />
          </div>

          <TabelTereliminasi daftar={hasil.tereliminasi} semua={semua} />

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
