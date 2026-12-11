import type { SifatKriteria } from "@/types/wp";

export interface KriteriaAwal {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly sifat: SifatKriteria;
  readonly bobot: number;
}
