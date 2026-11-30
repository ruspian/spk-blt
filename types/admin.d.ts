import type { NamaIkon } from "@/components/icons";
import type { BarisPeringkat } from "@/lib/services/spk";

export interface KelompokDusun {
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly baris: ReadonlyArray<BarisPeringkat>;
}

export interface ItemMenu {
  readonly href: string;
  readonly label: string;
  readonly ikon: NamaIkon;
  /** Kode indeks arsip yang tampil di sidebar, mis. "01" atau "P1". */
  readonly kode: string;
}

/** Ringkasan periode aktif untuk sidebar admin. */
export interface StatusPeriodeAktif {
  readonly nama: string;
  readonly dipublikasikan: boolean;
}
