import type {
  NilaiPerKriteria,
  StatusKelayakan,
  WpKriteriaTernormalisasi,
} from "@/types/wp";

export interface InfoPeriode {
  readonly id: string;
  readonly nama: string;
  readonly tahun: number;
  readonly tanggalAcuan: Date;
  readonly usiaMinimal: number;
  readonly aktif: boolean;
  readonly dipublikasikan: boolean;
  readonly dihitungPada: Date | null;
}

// Warga yang lolos saringan (usia cukup, nilai kriteria lengkap).
export interface Kandidat {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly nilai: NilaiPerKriteria;
}

export interface BarisPeringkat extends Kandidat {
  readonly vektorS: number;
  readonly vektorV: number;
  readonly peringkatUmum: number;
  readonly peringkatDusun: number;
  readonly status: StatusKelayakan;
}

export interface WargaTereliminasi {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly alasan: string;
}

export interface HasilPerhitunganPeriode {
  readonly periode: InfoPeriode;
  readonly kriteria: ReadonlyArray<WpKriteriaTernormalisasi>;
  readonly peringkat: ReadonlyArray<BarisPeringkat>;
  readonly tereliminasi: ReadonlyArray<WargaTereliminasi>;
  readonly totalS: number;
}
