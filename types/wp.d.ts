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
