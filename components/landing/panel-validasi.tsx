import {
  DUSUN_CONTOH,
  ILUSTRASI,
  KUOTA_CONTOH,
  USIA_MINIMAL_CONTOH,
  type BerkasContoh,
} from "@/components/landing/data-ilustrasi";
import {
  BERKAS_DIPROSES,
  NAMA_TAHAP,
  TAHAP_CAP,
  type PosisiLinimasa,
} from "@/components/landing/jadwal-stempel";
import { formatAngka, StatusBadge } from "@/components/ui";

function jumlahPesaing(berkas: BerkasContoh): number {
  return ILUSTRASI.berkas.filter((b) => b.dusun === berkas.dusun && b.hasil)
    .length;
}

function keterangan(berkas: BerkasContoh, tahap: number): string {
  const nama = `Berkas ${berkas.huruf}`;
  const disisihkan = berkas.hasil === null;
  switch (tahap) {
    case 0:
      return `${nama} masuk ke meja validasi.`;
    case 1:
      return "Usia minimum dan kelengkapan nilai diperiksa lebih dulu.";
    case 2:
      return disisihkan
        ? "Berkas ini tidak lolos saring, jadi skornya tidak dihitung."
        : "Tiap nilai dipangkatkan dengan bobot (negatif untuk cost), lalu dikalikan menjadi S. V adalah S dibagi total S.";
    case TAHAP_CAP:
      return disisihkan
        ? `${nama} dicap disisihkan: ${berkas.alasanSisih}.`
        : `Setelah semua berkas dihitung, peringkat dibandingkan dengan kuota ${KUOTA_CONTOH.kuota} penerima dan ${KUOTA_CONTOH.cadangan} cadangan per dusun.`;
    default:
      return disisihkan
        ? `${nama} dipindahkan ke rak tanpa skor.`
        : `${nama} dipindahkan ke rak hasil bersama statusnya.`;
  }
}

function Lampu({ nyala, gagal }: { nyala: boolean; gagal?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-3 shrink-0 rounded-full border border-garis transition-colors motion-reduce:transition-none ${
        nyala ? (gagal ? "bg-karat" : "bg-[#e8962f]") : "bg-garis-halus"
      }`}
    />
  );
}

function Angka({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="min-w-0 border-l border-garis-halus px-3 first:border-l-0 first:pl-0">
      <dt className="text-xs text-teks-redup">{label}</dt>
      <dd className="font-angka text-sm font-semibold tabular-nums">{nilai}</dd>
    </div>
  );
}

/** Pembacaan alat: teks yang mengikuti posisi animasi */
export function PanelValidasi({
  berkas,
  posisi,
}: {
  berkas: BerkasContoh;
  posisi: PosisiLinimasa;
}) {
  const { hasil } = berkas;
  const lolos = hasil !== null;
  const peringkatTampil = hasil !== null && posisi.tahap >= TAHAP_CAP;

  return (
    <div className="px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        {/* Angka tetap memakai huruf mono: angka piksel mudah salah baca */}
        <h3 className="flex items-baseline gap-2 text-base">
          <span className="font-angka font-semibold">
            {posisi.tahap + 1}/{NAMA_TAHAP.length}
          </span>
          <span className="font-piksel text-xl font-bold">
            {NAMA_TAHAP[posisi.tahap]}
          </span>
        </h3>
        <p className="text-sm font-semibold">
          Berkas {berkas.huruf}, Dusun {berkas.dusun} dari{" "}
          {DUSUN_CONTOH.length} dusun contoh
        </p>
      </div>

      {/* Semua kemungkinan keterangan ditumpuk agar tinggi panel tidak melompat */}
      <div className="mt-1 grid">
        {BERKAS_DIPROSES.map((contoh) =>
          NAMA_TAHAP.map((nama, tahap) => (
            <p
              key={`${contoh.huruf}-${nama}`}
              className={`col-start-1 row-start-1 text-sm text-teks-redup ${
                contoh.huruf === berkas.huruf && tahap === posisi.tahap
                  ? ""
                  : "invisible"
              }`}
            >
              {keterangan(contoh, tahap)}
            </p>
          )),
        )}
      </div>

      <table className="mt-3 w-full table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b border-garis text-left">
            <th scope="col" className="py-1 pr-2 font-semibold">
              Pemeriksaan
            </th>
            <th scope="col" className="w-14 py-1 text-right font-semibold">
              Nilai
            </th>
            <th scope="col" className="w-18 py-1 text-right font-semibold">
              Bobot
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-garis-halus">
            <th scope="row" className="py-1.5 pr-2 text-left font-normal">
              <span className="flex items-center gap-2">
                <Lampu nyala={posisi.saringSelesai} gagal={!lolos} />
                <span>Usia (min. {USIA_MINIMAL_CONTOH}) dan kelengkapan</span>
              </span>
            </th>
            <td
              colSpan={2}
              className={`py-1.5 text-right font-semibold ${lolos ? "text-pinus" : "text-karat"}`}
            >
              {posisi.saringSelesai ? (lolos ? "Lolos" : "Gagal") : "–"}
            </td>
          </tr>
          {ILUSTRASI.kriteria.map((k, i) => {
            const nyala = i < posisi.lampuNyala;
            return (
              <tr key={k.id} className="border-b border-garis-halus">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                  <span className="flex items-center gap-2">
                    <Lampu nyala={nyala} />
                    <span>
                      <span className="font-angka text-xs">{k.kode}</span>{" "}
                      {k.nama} ({k.sifat === "BENEFIT" ? "benefit" : "cost"})
                    </span>
                  </span>
                </th>
                <td className="py-1.5 text-right font-angka tabular-nums">
                  {nyala ? (berkas.nilai[k.id] ?? "–") : "–"}
                </td>
                <td className="py-1.5 text-right font-angka tabular-nums">
                  {nyala ? formatAngka(k.bobotNormal, 4) : "–"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <dl className="mt-3 grid grid-cols-3">
        <Angka
          label="Vektor S"
          nilai={
            hasil && posisi.skorTampil ? formatAngka(hasil.vektorS, 4) : "–"
          }
        />
        <Angka
          label="Vektor V"
          nilai={
            hasil && posisi.skorTampil ? formatAngka(hasil.vektorV, 4) : "–"
          }
        />
        <Angka
          label="Peringkat dusun"
          nilai={
            peringkatTampil
              ? `${hasil.peringkatDusun} dari ${jumlahPesaing(berkas)}`
              : "–"
          }
        />
      </dl>

      <p className="mt-3 flex min-h-7 flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Hasil cap:</span>
        {!posisi.sudahDicap ? (
          <span className="text-teks-redup">menunggu stempel</span>
        ) : hasil ? (
          <StatusBadge status={hasil.status} />
        ) : (
          <span className="rounded-sm border border-karat px-2 py-0.5 text-xs font-semibold text-karat">
            Disisihkan
          </span>
        )}
      </p>
    </div>
  );
}
