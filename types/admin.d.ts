import type { NamaIkon } from "@/components/icons";
import type { BarisPeringkat } from "@/lib/services/spk";
import { ReactNode } from "react";

export interface KelompokDusun {
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly baris: ReadonlyArray<BarisPeringkat>;
}

export interface ItemMenu {
  readonly href: string;
  readonly label: string;
  readonly kode: ReactNode;
}

export interface StatusPeriodeAktif {
  readonly nama: string;
  readonly dipublikasikan: boolean;
}
