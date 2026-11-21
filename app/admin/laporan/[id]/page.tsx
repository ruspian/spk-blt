import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import {
  btnSecondary,
  formatAngka,
  labelStatus,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { hitungPeriode } from "@/lib/services/spk";

export const dynamic = "force-dynamic";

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

  const dicetakPada = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Makassar",
  });

  return (
    <article className="print-card mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/periode" className={btnSecondary}>
          ← Kembali
        </Link>
        <PrintButton />
      </div>

      <header className="mb-5 border-b-2 border-slate-800 pb-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest">
          Pemerintah Desa Banuroja
        </p>
        <h1 className="mt-1 wrap-break-words text-base font-bold uppercase sm:text-lg">
          Laporan Hasil Perankingan Kelayakan Penerima BLT
        </h1>
        <p className="text-sm">{hasil.periode.nama}</p>
        <p className="text-xs text-slate-600">
          Metode Weighted Product · Usia minimal {hasil.periode.usiaMinimal}{" "}
          tahun per {formatTanggalIndonesia(hasil.periode.tanggalAcuan)}
        </p>
      </header>

      <section className="mb-5">
        <h2 className="mb-2 text-sm font-bold">A. Kriteria dan Bobot</h2>
        <div className="overflow-x-auto">
          <table className="min-w-136 border border-slate-300 print:min-w-full">
            <thead>
              <tr>
                <th className={thClass}>Kode</th>
                <th className={thClass}>Kriteria</th>
                <th className={thClass}>Sifat</th>
                <th className={thClass}>Bobot awal</th>
                <th className={thClass}>Bobot normal (W)</th>
                <th className={thClass}>Pangkat</th>
              </tr>
            </thead>
            <tbody>
              {hasil.kriteria.map((k) => (
                <tr key={k.id}>
                  <td className={tdClass}>{k.kode}</td>
                  <td className={tdClass}>{k.nama}</td>
                  <td className={tdClass}>
                    {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                  </td>
                  <td className={tdClass}>{formatAngka(k.bobot, 2)}</td>
                  <td className={tdClass}>{formatAngka(k.bobotNormal, 4)}</td>
                  <td className={tdClass}>{formatAngka(k.pangkat, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-5">
        <h2 className="mb-2 text-sm font-bold">B. Kuota Penerima per Dusun</h2>
        <div className="overflow-x-auto">
          <table className="min-w-md border border-slate-300 print:min-w-full">
            <thead>
              <tr>
                <th className={thClass}>Dusun</th>
                <th className={thClass}>Kuota penerima</th>
                <th className={thClass}>Cadangan</th>
                <th className={thClass}>Warga ikut perhitungan</th>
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
                    <td className={tdClass}>{d.nama}</td>
                    <td className={tdClass}>{k?.kuota ?? 0} orang</td>
                    <td className={tdClass}>{k?.cadangan ?? 0} orang</td>
                    <td className={tdClass}>{jumlah} orang</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-bold">
          C. Hasil Perankingan per Dusun
        </h2>
        {daftarDusun.map((d) => {
          const baris = hasil.peringkat
            .filter((p) => p.dusunId === d.id)
            .sort((a, b) => a.peringkatDusun - b.peringkatDusun);
          return (
            <div key={d.id} className="mb-4">
              <h3 className="mb-1 text-sm font-semibold">{d.nama}</h3>
              {baris.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Tidak ada warga yang ikut perhitungan.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-184 border border-slate-300 print:min-w-full">
                    <thead>
                      <tr>
                        <th className={thClass}>Rank</th>
                        <th className={thClass}>NIK</th>
                        <th className={`${thClass} min-w-44`}>Nama</th>
                        <th className={thClass}>Usia</th>
                        <th className={thClass}>Vektor S</th>
                        <th className={thClass}>Vektor V</th>
                        <th className={thClass}>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {baris.map((b) => (
                        <tr key={b.wargaId}>
                          <td className={tdClass}>{b.peringkatDusun}</td>
                          <td className={`${tdClass} font-mono`}>{b.nik}</td>
                          <td className={tdClass}>{b.nama}</td>
                          <td className={tdClass}>{b.usia}</td>
                          <td className={tdClass}>
                            {formatAngka(b.vektorS, 6)}
                          </td>
                          <td className={tdClass}>
                            {formatAngka(b.vektorV, 6)}
                          </td>
                          <td className={tdClass}>{labelStatus(b.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <footer
        className="mt-8 grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 sm:gap-8 print:grid-cols-2"
        style={{ breakInside: "avoid" }}
      >
        <div>
          <p className="text-xs text-slate-600">Dicetak: {dicetakPada}</p>
        </div>
        <div className="text-center">
          <p>Banuroja, {formatTanggalIndonesia(new Date())}</p>
          <p className="mt-1">Kepala Desa Banuroja</p>
          <div className="h-20" />
          <p className="border-t border-slate-700 pt-1">
            (.................................)
          </p>
        </div>
      </footer>
    </article>
  );
}
