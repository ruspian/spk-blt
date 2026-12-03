import { StatusKelayakan, WpKriteriaTernormalisasi } from "@/lib/wp";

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

export interface BarisPeringkat {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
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

interface Kandidat {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
}
