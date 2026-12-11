import Link from "next/link";
import { notFound } from "next/navigation";
import Pengesahan from "@/components/pengesahan";
import { PrintButton } from "@/components/print-button";
import {
  angkaClass,
  btnSecondary,
  formatAngka,
  labelSifat,
  labelStatus,
  tdRapatClass,
  thRapatClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { kelompokkanPerDusun } from "@/lib/kelompok-dusun";
import { adaBatasStatus } from "@/lib/peringkat";
import { prisma } from "@/lib/prisma";
import { hitungPeriode } from "@/lib/services/spk";

export const dynamic = "force-dynamic";

const selAngka = `${tdRapatClass} ${angkaClass}`;
const judulSeksi =
  "mb-2 font-judul text-base font-semibold text-teks print:text-sm";
const tabelDokumen = "w-full border border-garis-halus";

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

  const kelompok = kelompokkanPerDusun(hasil.peringkat, daftarDusun);
  const ttdDiTabel = (kelompok[kelompok.length - 1]?.baris.length ?? 0) > 0;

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
                <th className={thRapatClass}>Kode</th>
                <th className={thRapatClass}>Kriteria</th>
                <th className={thRapatClass}>Sifat</th>
                <th className={thRapatClass}>Bobot awal</th>
                <th className={thRapatClass}>Bobot normal (W)</th>
                <th className={thRapatClass}>Pangkat</th>
              </tr>
            </thead>
            <tbody>
              {hasil.kriteria.map((k) => (
                <tr key={k.id}>
                  <td className={selAngka} data-label="Kode">
                    {k.kode}
                  </td>
                  <td className={tdRapatClass} data-label="Kriteria">
                    {k.nama}
                  </td>
                  <td className={tdRapatClass} data-label="Sifat">
                    {labelSifat(k.sifat)}
                  </td>
                  <td className={selAngka} data-label="Bobot awal">
                    {formatAngka(k.bobot, 2)}
                  </td>
                  <td className={selAngka} data-label="Bobot normal (W)">
                    {formatAngka(k.bobotNormal, 4)}
                  </td>
                  <td className={selAngka} data-label="Pangkat">
                    {formatAngka(k.pangkat, 4)}
                  </td>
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
                <th className={thRapatClass}>Dusun</th>
                <th className={thRapatClass}>Kuota penerima</th>
                <th className={thRapatClass}>Cadangan</th>
                <th className={thRapatClass}>Warga ikut perhitungan</th>
              </tr>
            </thead>
            <tbody>
              {kelompok.map((g) => {
                const k = kuota.find((item) => item.dusunId === g.dusunId);
                return (
                  <tr key={g.dusunId}>
                    <td className={tdRapatClass} data-label="Dusun">
                      {g.dusunNama}
                    </td>
                    <td className={tdRapatClass} data-label="Kuota penerima">
                      {k?.kuota ?? 0} orang
                    </td>
                    <td className={tdRapatClass} data-label="Cadangan">
                      {k?.cadangan ?? 0} orang
                    </td>
                    <td
                      className={tdRapatClass}
                      data-label="Warga ikut perhitungan"
                    >
                      {g.baris.length} orang
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className={judulSeksi}>C. Hasil Perankingan per Dusun</h2>
        {kelompok.map(({ dusunId, dusunNama, baris }, indeksDusun) => {
          const dusunTerakhir = indeksDusun === kelompok.length - 1;
          return (
            <div key={dusunId} className="mb-4">
              <h3 className="mb-1 font-ui text-sm font-semibold">
                {dusunNama}
              </h3>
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
                        <th className={thRapatClass}>Rank</th>
                        <th className={thRapatClass}>NIK</th>
                        <th className={thRapatClass}>Nama</th>
                        <th className={thRapatClass}>Usia</th>
                        <th className={thRapatClass}>Vektor S</th>
                        <th className={thRapatClass}>Vektor V</th>
                        <th className={thRapatClass}>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {baris.map((b, i) => {
                        const dibawa = dusunTerakhir && i >= baris.length - 2;
                        const kelas = [
                          adaBatasStatus(baris, i) ? "batas-status" : "",
                          dibawa ? "bawa-ttd" : "",
                        ]
                          .filter(Boolean)
                          .join(" ");
                        return (
                          <tr key={b.wargaId} className={kelas || undefined}>
                            <td className={`${selAngka} k-urut`}>
                              {b.peringkatDusun}
                            </td>
                            <td
                              className={`${selAngka} k-nik whitespace-nowrap`}
                            >
                              {b.nik}
                            </td>
                            <td className={`${tdRapatClass} k-nama`}>
                              {b.nama}
                            </td>
                            <td className={`${selAngka} k-usia`}>{b.usia}</td>
                            <td className={`${selAngka} k-s`}>
                              {formatAngka(b.vektorS, 6)}
                            </td>
                            <td className={`${selAngka} k-nilai`}>
                              {formatAngka(b.vektorV, 6)}
                            </td>
                            <td
                              className={`${tdRapatClass} k-status font-semibold`}
                            >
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

      <footer className={`mt-8 ${ttdDiTabel ? "print:hidden" : ""}`}>
        <Pengesahan
          namaPeriode={hasil.periode.nama}
          denganJudul={!ttdDiTabel}
        />
      </footer>
    </article>
  );
}
