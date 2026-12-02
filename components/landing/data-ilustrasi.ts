import {
  hitungWeightedProduct,
  tentukanPeringkatDanStatus,
  type ItemPeringkat,
  type KuotaWp,
  type StatusKelayakan,
  type WpKriteria,
} from "@/lib/wp";

export type DusunContoh = "I" | "II";

export const DUSUN_CONTOH: ReadonlyArray<DusunContoh> = ["I", "II"];
export const USIA_MINIMAL_CONTOH = 40;
export const KUOTA_CONTOH: KuotaWp = { kuota: 2, cadangan: 1 };

const KRITERIA_CONTOH: ReadonlyArray<WpKriteria> = [
  { id: "k1", kode: "K1", nama: "Penghasilan", sifat: "COST", bobot: 5 },
  { id: "k2", kode: "K2", nama: "Tanggungan", sifat: "BENEFIT", bobot: 4 },
  { id: "k3", kode: "K3", nama: "Kondisi rumah", sifat: "BENEFIT", bobot: 3 },
];

interface BerkasMasuk {
  readonly warga: string;
  readonly dusun: DusunContoh;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
}

const BERKAS_MASUK: ReadonlyArray<BerkasMasuk> = [
  { warga: "Maman", dusun: "I", usia: 58, nilai: { k1: 2, k2: 4, k3: 3 } },
  { warga: "Otong", dusun: "II", usia: 47, nilai: { k1: 4, k2: 2, k3: 2 } },
  { warga: "Mei-Mei", dusun: "I", usia: 63, nilai: { k1: 1, k2: 3, k3: 5 } },
  { warga: "Juned", dusun: "II", usia: 35, nilai: { k1: 2, k2: 3, k3: 4 } },
  { warga: "Udin", dusun: "II", usia: 52, nilai: { k1: 1, k2: 5, k3: 4 } },
  { warga: "Komang", dusun: "I", usia: 44, nilai: { k1: 5, k2: 1, k3: 1 } },
  { warga: "Ijah", dusun: "II", usia: 49, nilai: { k1: 3, k2: 4, k3: 3 } },
  { warga: "Suminah", dusun: "I", usia: 55, nilai: { k1: 2, k2: 4 } },
  { warga: "Sentot", dusun: "I", usia: 41, nilai: { k1: 3, k2: 2, k3: 4 } },
  { warga: "Jannah", dusun: "II", usia: 60, nilai: { k1: 2, k2: 2, k3: 3 } },
];

export interface HasilBerkas {
  readonly vektorS: number;
  readonly vektorV: number;
  readonly peringkatDusun: number;
  readonly status: StatusKelayakan;
}

export interface BerkasContoh {
  readonly warga: string;
  readonly dusun: DusunContoh;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
  readonly alasanSisih: string | null;
  readonly hasil: HasilBerkas | null;
}

function alasanSisih(berkas: BerkasMasuk): string | null {
  if (berkas.usia < USIA_MINIMAL_CONTOH) {
    return `usia ${berkas.usia} tahun, di bawah batas ${USIA_MINIMAL_CONTOH}`;
  }
  const kurang = KRITERIA_CONTOH.some((k) => {
    const nilai = berkas.nilai[k.id];
    return nilai === undefined || nilai <= 0;
  });
  return kurang ? "nilai belum lengkap" : null;
}

function susunIlustrasi() {
  const lolos = BERKAS_MASUK.filter((b) => alasanSisih(b) === null);
  const wp = hitungWeightedProduct(
    KRITERIA_CONTOH,
    lolos.map((b) => ({ id: b.warga, nilai: b.nilai })),
  );
  const skorPerHuruf = new Map(wp.hasil.map((h) => [h.id, h] as const));

  const items = lolos.flatMap((b): ItemPeringkat[] => {
    const skor = skorPerHuruf.get(b.warga);
    if (!skor) return [];
    return [
      {
        id: b.warga,
        dusunId: b.dusun,
        nama: `Berkas ${b.warga}`,
        vektorS: skor.vektorS,
        vektorV: skor.vektorV,
      },
    ];
  });

  const peringkat = new Map(
    tentukanPeringkatDanStatus(
      items,
      new Map(DUSUN_CONTOH.map((d) => [d, KUOTA_CONTOH] as const)),
    ).map((b) => [b.id, b] as const),
  );

  const berkas = BERKAS_MASUK.map((b): BerkasContoh => {
    const alasan = alasanSisih(b);
    return {
      warga: b.warga,
      dusun: b.dusun,
      usia: b.usia,
      nilai: b.nilai,
      alasanSisih: alasan,
      hasil: peringkat.get(b.warga) ?? null,
    };
  });

  return { berkas, kriteria: wp.kriteria };
}

export const ILUSTRASI = susunIlustrasi();
