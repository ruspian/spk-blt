import type { NilaiPerKriteria, StatusKelayakan } from "@/types/wp";

export type DusunContoh = "I" | "II";

export interface BerkasMasuk {
  readonly warga: string;
  readonly dusun: DusunContoh;
  readonly usia: number;
  readonly nilai: NilaiPerKriteria;
}

export interface HasilBerkas {
  readonly vektorS: number;
  readonly vektorV: number;
  readonly peringkatDusun: number;
  readonly status: StatusKelayakan;
}

export interface BerkasContoh extends BerkasMasuk {
  readonly alasanSisih: string | null;
  readonly hasil: HasilBerkas | null;
}

export interface JadwalBerkas {
  readonly berkas: BerkasContoh;
  readonly mulaiTahap: readonly [number, number, number, number, number];
  readonly waktuSaring: number;
  readonly waktuLampu: ReadonlyArray<number>;
  readonly waktuSkor: number | null;
  readonly waktuCap: number;
  readonly selesai: number;
}

export interface PosisiLinimasa {
  readonly indeksBerkas: number;
  readonly tahap: number;
  readonly saringSelesai: boolean;
  readonly lampuNyala: number;
  readonly skorTampil: boolean;
  readonly sudahDicap: boolean;
}

export interface PosisiKertas {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly s: number;
}
