export interface KriteriaAwal {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly sifat: "BENEFIT" | "COST";
  readonly bobot: number;
}
