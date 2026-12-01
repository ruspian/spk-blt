import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import {
  angkaClass,
  btnSecondary,
  formatAngka,
  labelStatus,
  selRapatClass,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { hitungPeriode } from "@/lib/services/spk";

export const dynamic = "force-dynamic";

const kepala = `${thClass} ${selRapatClass}`;
const sel = `${tdClass} ${selRapatClass}`;
const selAngka = `${sel} ${angkaClass}`;
const judulSeksi = "mb-2 font-judul text-base font-semibold text-teks print:text-sm";
const tabelDokumen = "w-full border border-garis-halus";

/**
 * Blok pengesahan. Saat dicetak, blok ini ditaruh di dalam baris terakhir
 * tabel peringkat (lihat `ttdDiTabel`) bersama dua baris datanya, supaya tidak
 * pernah tertinggal sendirian di halaman terakhir dan tidak terpotong.
 */
function Pengesahan({
  namaPeriode,
  denganJudul,
}: {
  namaPeriode: string;
  denganJudul: boolean;
}) {
  const dicetakPada = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Makassar",
  });
  return (
    <div
      className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 sm:gap-8 print:grid-cols-2"
      style={{ breakInside: "avoid" }}
    >
      {denganJudul ? (
        <p className="hidden border-t border-garis-halus pt-2 text-xs print:col-span-2 print:block">
          Pengesahan laporan hasil perankingan: {namaPeriode}
        </p>
      ) : null}
      <div>
        <p className="text-xs text-teks-redup">Dicetak: {dicetakPada}</p>
      </div>
      <div className="text-center">
        <p>Banuroja, {formatTanggalIndonesia(new Date())}</p>
        <p className="mt-1">Kepala Desa Banuroja</p>
        <div className="h-20" />
        <p className="border-t border-garis pt-1">
          (.................................)
        </p>
      </div>
    </div>
  );
}

export default async function LaporanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [hasil, daftarDusun, kuota] = await Promise.all([
    hitungPeriode(id),
    prisma.dusun.findMany({
      orderBy: { urutan: "asc" },
      select: { id: true, nama: true },
    }),
    prisma.kuotaDusun.findMany({ where: { periodeId: id } }),
  ]);
  if (!hasil) notFound();

  const barisPerDusun = daftarDusun.map((d) => ({
    dusun: d,
    baris: hasil.peringkat
      .filter((p) => p.dusunId === d.id)
      .sort((a, b) => a.peringkatDusun - b.peringkatDusun),
  }));
  // Dusun terakhir punya tabel: pengesahan ikut di dalamnya saat dicetak.
  const ttdDiTabel =
    (barisPerDusun[barisPerDusun.length - 1]?.baris.length ?? 0) > 0;

  return (
    <article className="print-card mx-auto max-w-5xl border border-garis bg-panel p-4 sm:p-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/periode" className={btnSecondary}>
          ← Kembali
        </Link>
        <PrintButton />
      </div>

      <header className="mb-5 border-b-2 border-garis pb-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest">
          Pemerintah Desa Banuroja
        </p>
        <h1 className="mt-1 wrap-break-word text-base font-bold uppercase sm:text-lg">
          Laporan Hasil Perankingan Kelayakan Penerima BLT
        </h1>
        <p className="text-sm">{hasil.periode.nama}</p>
        <p className="text-xs text-teks-redup">
          Metode Weighted Product · Usia minimal {hasil.periode.usiaMinimal}{" "}
          tahun per {formatTanggalIndonesia(hasil.periode.tanggalAcuan)}
        </p>
      </header>

      <section className="mb-5">
        <h2 className={judulSeksi}>A. Kriteria dan Bobot</h2>
        <div className="overflow-x-auto">
          <table className={`tabel-kartu ${tabelDokumen}`}>
            <thead>
              <tr>
                <th className={kepala}>Kode</th>
                <th className={kepala}>Kriteria</th>
                <th className={kepala}>Sifat</th>
                <th className={kepala}>Bobot awal</th>
                <th className={kepala}>Bobot normal (W)</th>
                <th className={kepala}>Pangkat</th>
              </tr>
            </thead>
            <tbody>
              {hasil.kriteria.map((k) => (
                <tr key={k.id}>
                  <td className={selAngka} data-label="Kode">{k.kode}</td>
                  <td className={sel} data-label="Kriteria">{k.nama}</td>
                  <td className={sel} data-label="Sifat">
                    {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                  </td>
                  <td className={selAngka} data-label="Bobot awal">{formatAngka(k.bobot, 2)}</td>
                  <td className={selAngka} data-label="Bobot normal (W)">{formatAngka(k.bobotNormal, 4)}</td>
                  <td className={selAngka} data-label="Pangkat">{formatAngka(k.pangkat, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-5">
        <h2 className={judulSeksi}>B. Kuota Penerima per Dusun</h2>
        <div className="overflow-x-auto">
          <table className={`tabel-kartu ${tabelDokumen}`}>
            <thead>
              <tr>
                <th className={kepala}>Dusun</th>
                <th className={kepala}>Kuota penerima</th>
                <th className={kepala}>Cadangan</th>
                <th className={kepala}>Warga ikut perhitungan</th>
              </tr>
            </thead>
            <tbody>
              {daftarDusun.map((d) => {
                const k = kuota.find((item) => item.dusunId === d.id);
                const jumlah = hasil.peringkat.filter(
                  (p) => p.dusunId === d.id,
                ).length;
                return (
                  <tr key={d.id}>
                    <td className={sel} data-label="Dusun">{d.nama}</td>
                    <td className={sel} data-label="Kuota penerima">{k?.kuota ?? 0} orang</td>
                    <td className={sel} data-label="Cadangan">{k?.cadangan ?? 0} orang</td>
                    <td className={sel} data-label="Warga ikut perhitungan">{jumlah} orang</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className={judulSeksi}>
          C. Hasil Perankingan per Dusun
        </h2>
        {barisPerDusun.map(({ dusun: d, baris }, indeksDusun) => {
          const dusunTerakhir = indeksDusun === barisPerDusun.length - 1;
          return (
            <div key={d.id} className="mb-4">
              <h3 className="mb-1 font-ui text-sm font-semibold">{d.nama}</h3>
              {baris.length === 0 ? (
                <p className="text-xs text-teks-redup">
                  Tidak ada warga yang ikut perhitungan.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table
                    className={`tabel-peringkat tabel-hitung ${tabelDokumen}`}
                  >
                    <thead>
                      <tr>
                        <th className={kepala}>Rank</th>
                        <th className={kepala}>NIK</th>
                        <th className={kepala}>Nama</th>
                        <th className={kepala}>Usia</th>
                        <th className={kepala}>Vektor S</th>
                        <th className={kepala}>Vektor V</th>
                        <th className={kepala}>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {baris.map((b, i) => {
                        const berikut = baris[i + 1];
                        const gantiStatus =
                          berikut !== undefined && berikut.status !== b.status;
                        // Dua baris terakhir dibawa ke halaman yang sama dengan pengesahan
                        const dibawa =
                          dusunTerakhir && i >= baris.length - 2;
                        const kelas = [
                          gantiStatus ? "batas-status" : "",
                          dibawa ? "bawa-ttd" : "",
                        ]
                          .filter(Boolean)
                          .join(" ");
                        return (
                          <tr
                            key={b.wargaId}
                            className={kelas || undefined}
                          >
                            <td className={`${selAngka} k-urut`}>
                              {b.peringkatDusun}
                            </td>
                            <td className={`${selAngka} k-nik whitespace-nowrap`}>
                              {b.nik}
                            </td>
                            <td className={`${sel} k-nama`}>{b.nama}</td>
                            <td className={`${selAngka} k-usia`}>{b.usia}</td>
                            <td className={`${selAngka} k-s`}>
                              {formatAngka(b.vektorS, 6)}
                            </td>
                            <td className={`${selAngka} k-nilai`}>
                              {formatAngka(b.vektorV, 6)}
                            </td>
                            <td className={`${sel} k-status font-semibold`}>
                              {labelStatus(b.status)}
                            </td>
                          </tr>
                        );
                      })}
                      {dusunTerakhir ? (
                        <tr className="ttd-cetak hidden print:table-row">
                          <td colSpan={7}>
                            <div className="pt-5">
                              <Pengesahan
                                namaPeriode={hasil.periode.nama}
                                denganJudul={false}
                              />
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <footer
        className={`mt-8 ${ttdDiTabel ? "print:hidden" : ""}`}
      >
        <Pengesahan
          namaPeriode={hasil.periode.nama}
          denganJudul={!ttdDiTabel}
        />
      </footer>
    </article>
  );
}
