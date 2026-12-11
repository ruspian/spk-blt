import type { SifatKriteria, StatusKelayakan } from "@/types/wp";

export interface PeriodePublik {
  readonly id: string;
  readonly nama: string;
  readonly tahun: number;
  readonly usiaMinimal: number;
  readonly dihitungPada: Date | null;
}

export interface KriteriaPublik {
  readonly kode: string;
  readonly nama: string;
  readonly sifat: SifatKriteria;
  readonly bobotNormal: number;
}

export interface BarisPublik {
  readonly id: string;
  readonly nikTersamar: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly peringkatDusun: number;
  readonly vektorV: number;
  readonly status: StatusKelayakan;
}

export interface KelompokDusunPublik {
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly kuota: number;
  readonly kuotaCadangan: number;
  readonly baris: ReadonlyArray<BarisPublik>;
  readonly totalBaris: number;
}

export interface FilterPublik {
  readonly daftarPeriode: ReadonlyArray<PeriodePublik>;
  readonly periodeTerpilih: PeriodePublik | null;
  readonly daftarDusun: ReadonlyArray<{
    readonly id: string;
    readonly nama: string;
  }>;
}

export interface HasilPublik {
  readonly kriteria: ReadonlyArray<KriteriaPublik>;
  readonly kelompok: ReadonlyArray<KelompokDusunPublik>;
}

export interface DataPublik extends FilterPublik, HasilPublik {}

export interface InfoBeranda {
  readonly nama: string;
  readonly tahun: number;
  readonly dihitungPada: Date | null;
  readonly jumlahDusun: number;
  readonly totalKuota: number;
}
