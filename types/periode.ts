import type { DusunOpsi } from "@/types/warga";

export interface KuotaAwal {
  readonly kuota: number;
  readonly cadangan: number;
}

export interface PeriodeAwal {
  readonly id?: string;
  readonly nama: string;
  readonly tahun: number;
  readonly tanggalAcuan: string;
  readonly usiaMinimal: number;
  readonly kuota: Readonly<Record<string, KuotaAwal>>;
}

export interface PeriodeFormProps {
  dusun: ReadonlyArray<DusunOpsi>;
  awal: PeriodeAwal;
}
