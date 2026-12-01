export interface SearchParamsWarga {
  q?: string;
  dusun?: string;
  hal?: string;
  /** "gagal" bila hitung ulang gagal sesudah menyimpan */
  hitung?: string;
}

export interface PropsFilterWarga {
  readonly q: string;
  readonly dusunId: string;
  readonly daftarDusun: ReadonlyArray<{
    readonly id: string;
    readonly nama: string;
  }>;
}

export interface DusunOpsi {
  readonly id: string;
  readonly nama: string;
}

export interface KriteriaOpsi {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly sifat: "BENEFIT" | "COST";
}

export interface WargaAwal {
  readonly id: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly tanggalLahir: string;
  readonly nilai: Readonly<Record<string, number>>;
}
