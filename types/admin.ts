import type { ReactNode } from "react";
import type { BarisPeringkat } from "@/types/spk";

export interface KelompokDusun {
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly baris: ReadonlyArray<BarisPeringkat>;
}

export interface ItemMenu {
  readonly href: string;
  readonly label: string;
  readonly ikon: ReactNode;
}

export interface StatusPeriodeAktif {
  readonly nama: string;
  readonly dipublikasikan: boolean;
}
