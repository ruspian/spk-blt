export type SifatKriteria = "BENEFIT" | "COST";
export type StatusKelayakan = "SANGAT_LAYAK" | "LAYAK" | "TIDAK_LAYAK";

export interface WpKriteria {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly sifat: SifatKriteria;
  readonly bobot: number;
}

export interface WpKriteriaTernormalisasi extends WpKriteria {
  readonly bobotNormal: number;
  readonly pangkat: number;
}

export interface WpAlternatif {
  readonly id: string;
  readonly nilai: Readonly<Record<string, number>>;
}

export interface WpHasilAlternatif {
  readonly id: string;
  readonly vektorS: number;
  readonly vektorV: number;
}

export interface WpOutput {
  readonly kriteria: ReadonlyArray<WpKriteriaTernormalisasi>;
  readonly hasil: ReadonlyArray<WpHasilAlternatif>;
  readonly totalS: number;
}

export class WpError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WpError";
  }
}

export function normalisasiBobot(
  kriteria: ReadonlyArray<WpKriteria>,
): ReadonlyArray<WpKriteriaTernormalisasi> {
  if (kriteria.length === 0) {
    throw new WpError("Minimal satu kriteria diperlukan untuk perhitungan WP.");
  }

  for (const k of kriteria) {
    if (!Number.isFinite(k.bobot) || k.bobot <= 0) {
      throw new WpError(
        `Bobot kriteria ${k.kode} harus berupa angka lebih besar dari 0.`,
      );
    }
  }

  const totalBobot = kriteria.reduce((jumlah, k) => jumlah + k.bobot, 0);

  return kriteria.map((k): WpKriteriaTernormalisasi => {
    const bobotNormal = k.bobot / totalBobot;
    return {
      ...k,
      bobotNormal,
      pangkat: k.sifat === "BENEFIT" ? bobotNormal : -bobotNormal,
    };
  });
}

export function hitungVektorS(
  alternatif: WpAlternatif,
  kriteria: ReadonlyArray<WpKriteriaTernormalisasi>,
): number {
  let vektorS = 1;

  for (const k of kriteria) {
    const nilai = alternatif.nilai[k.id];
    if (nilai === undefined || !Number.isFinite(nilai) || nilai <= 0) {
      throw new WpError(
        `Nilai kriteria ${k.kode} untuk alternatif ${alternatif.id} harus berupa angka positif.`,
      );
    }
    vektorS *= Math.pow(nilai, k.pangkat);
  }

  return vektorS;
}

export function hitungWeightedProduct(
  kriteria: ReadonlyArray<WpKriteria>,
  alternatif: ReadonlyArray<WpAlternatif>,
): WpOutput {
  const kriteriaNormal = normalisasiBobot(kriteria);

  const daftarS = alternatif.map((a) => ({
    id: a.id,
    vektorS: hitungVektorS(a, kriteriaNormal),
  }));

  const totalS = daftarS.reduce((jumlah, item) => jumlah + item.vektorS, 0);

  const hasil = daftarS.map(
    (item): WpHasilAlternatif => ({
      id: item.id,
      vektorS: item.vektorS,
      vektorV: totalS > 0 ? item.vektorS / totalS : 0,
    }),
  );

  return { kriteria: kriteriaNormal, hasil, totalS };
}

export interface ItemPeringkat {
  readonly id: string;
  readonly dusunId: string;
  readonly nama: string;
  readonly vektorS: number;
  readonly vektorV: number;
}

export interface KuotaWp {
  readonly kuota: number;
  readonly cadangan: number;
}

export interface ItemBerperingkat extends ItemPeringkat {
  readonly peringkatUmum: number;
  readonly peringkatDusun: number;
  readonly status: StatusKelayakan;
}

function tentukanStatus(
  peringkatDusun: number,
  kuota: KuotaWp,
): StatusKelayakan {
  if (peringkatDusun <= kuota.kuota) return "SANGAT_LAYAK";
  if (peringkatDusun <= kuota.kuota + kuota.cadangan) return "LAYAK";
  return "TIDAK_LAYAK";
}

export function tentukanPeringkatDanStatus(
  items: ReadonlyArray<ItemPeringkat>,
  kuotaPerDusun: ReadonlyMap<string, KuotaWp>,
): ReadonlyArray<ItemBerperingkat> {
  const terurut = [...items].sort((a, b) => {
    if (b.vektorV !== a.vektorV) return b.vektorV - a.vektorV;
    return a.nama.localeCompare(b.nama, "id");
  });

  const penghitungDusun = new Map<string, number>();

  return terurut.map((item, index): ItemBerperingkat => {
    const peringkatDusun = (penghitungDusun.get(item.dusunId) ?? 0) + 1;
    penghitungDusun.set(item.dusunId, peringkatDusun);

    const kuota = kuotaPerDusun.get(item.dusunId) ?? { kuota: 0, cadangan: 0 };

    return {
      ...item,
      peringkatUmum: index + 1,
      peringkatDusun,
      status: tentukanStatus(peringkatDusun, kuota),
    };
  });
}
