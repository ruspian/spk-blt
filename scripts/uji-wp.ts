import {
  hitungWeightedProduct,
  tentukanPeringkatDanStatus,
  type KuotaWp,
  type WpAlternatif,
  type WpKriteria,
} from "../lib/wp";
import { hitungUsia } from "../lib/age";

const kriteria: ReadonlyArray<WpKriteria> = [
  { id: "c1", kode: "C1", nama: "Penghasilan", sifat: "COST", bobot: 5 },
  { id: "c2", kode: "C2", nama: "Tanggungan", sifat: "BENEFIT", bobot: 3 },
  { id: "c3", kode: "C3", nama: "Kondisi Rumah", sifat: "BENEFIT", bobot: 2 },
];

const alternatif: ReadonlyArray<WpAlternatif> = [
  { id: "A", nilai: { c1: 2, c2: 4, c3: 3 } },
  { id: "B", nilai: { c1: 4, c2: 2, c3: 5 } },
  { id: "C", nilai: { c1: 3, c2: 5, c3: 4 } },
];

let gagal = 0;
function pastikan(kondisi: boolean, pesan: string): void {
  if (!kondisi) {
    gagal += 1;
    console.error(`GAGAL: ${pesan}`);
  } else {
    console.log(`ok    : ${pesan}`);
  }
}
function hampirSama(a: number, b: number, toleransi = 1e-9): boolean {
  return Math.abs(a - b) <= toleransi;
}

const out = hitungWeightedProduct(kriteria, alternatif);

const totalBobot = out.kriteria.reduce((j, k) => j + k.bobotNormal, 0);
pastikan(hampirSama(totalBobot, 1), "Σ bobot ternormalisasi = 1");
pastikan(
  hampirSama(out.kriteria[0]?.bobotNormal ?? NaN, 0.5),
  "W1 = 5/10 = 0,5",
);
pastikan(
  hampirSama(out.kriteria[0]?.pangkat ?? NaN, -0.5),
  "pangkat cost bernilai negatif",
);
pastikan(
  hampirSama(out.kriteria[1]?.pangkat ?? NaN, 0.3),
  "pangkat benefit bernilai positif",
);

const sManualA = Math.pow(2, -0.5) * Math.pow(4, 0.3) * Math.pow(3, 0.2);
const hasilA = out.hasil.find((h) => h.id === "A");
pastikan(
  hasilA !== undefined && hampirSama(hasilA.vektorS, sManualA),
  "S_A sesuai hitungan manual",
);

const totalV = out.hasil.reduce((j, h) => j + h.vektorV, 0);
pastikan(hampirSama(totalV, 1), "Σ V_i = 1");

const outBaru = hitungWeightedProduct(
  [
    ...kriteria,
    { id: "c4", kode: "C4", nama: "Aset", sifat: "COST", bobot: 10 },
  ],
  alternatif.map((a) => ({ id: a.id, nilai: { ...a.nilai, c4: 1 } })),
);
pastikan(
  hampirSama(
    outBaru.kriteria.reduce((j, k) => j + k.bobotNormal, 0),
    1,
  ),
  "menambah kriteria => bobot dinormalisasi ulang, Σ tetap 1",
);

const kuota = new Map<string, KuotaWp>([["d1", { kuota: 1, cadangan: 1 }]]);
const ranking = tentukanPeringkatDanStatus(
  out.hasil.map((h) => ({
    id: h.id,
    dusunId: "d1",
    nama: h.id,
    vektorS: h.vektorS,
    vektorV: h.vektorV,
  })),
  kuota,
);
pastikan(
  ranking[0]?.status === "SANGAT_LAYAK",
  "kuota 1: peringkat 1 = Sangat Layak (penerima)",
);
pastikan(
  ranking[1]?.status === "LAYAK",
  "cadangan 1: peringkat 2 = Layak (cadangan)",
);
pastikan(ranking[2]?.status === "TIDAK_LAYAK", "peringkat 3 = Tidak Layak");

const kuotaBeda = new Map<string, KuotaWp>([
  ["d1", { kuota: 1, cadangan: 0 }],
  ["d2", { kuota: 0, cadangan: 1 }],
]);
const rankingDusun = tentukanPeringkatDanStatus(
  [
    { id: "p", dusunId: "d1", nama: "P", vektorS: 3, vektorV: 0.5 },
    { id: "q", dusunId: "d1", nama: "Q", vektorS: 2, vektorV: 0.3 },
    { id: "r", dusunId: "d2", nama: "R", vektorS: 1, vektorV: 0.2 },
  ],
  kuotaBeda,
);
pastikan(
  rankingDusun.find((r) => r.id === "p")?.status === "SANGAT_LAYAK" &&
    rankingDusun.find((r) => r.id === "q")?.status === "TIDAK_LAYAK" &&
    rankingDusun.find((r) => r.id === "r")?.status === "LAYAK",
  "kuota & cadangan dihitung per dusun (d1: 1+0, d2: 0+1)",
);
pastikan(
  rankingDusun.find((r) => r.id === "r")?.peringkatDusun === 1,
  "peringkat dusun dihitung terpisah",
);
pastikan(
  ranking.every(
    (r, i) => i === 0 || (ranking[i - 1]?.vektorV ?? 0) >= r.vektorV,
  ),
  "urutan V menurun",
);

pastikan(
  hitungUsia(
    new Date("1986-11-15T00:00:00Z"),
    new Date("2026-11-14T00:00:00Z"),
  ) === 39,
  "sehari sebelum ulang tahun ke-40 => 39 tahun",
);
pastikan(
  hitungUsia(
    new Date("1986-11-14T00:00:00Z"),
    new Date("2026-11-14T00:00:00Z"),
  ) === 40,
  "tepat ulang tahun ke-40 => 40 tahun",
);

console.log("\nVektor S/V contoh:");
for (const h of out.hasil) {
  console.log(
    `  ${h.id}: S=${h.vektorS.toFixed(6)}  V=${h.vektorV.toFixed(6)}`,
  );
}

if (gagal > 0) {
  console.error(`\n${gagal} pengujian gagal.`);
  process.exit(1);
}
console.log("\nSemua pengujian lulus.");
