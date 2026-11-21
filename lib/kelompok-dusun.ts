import { KelompokDusun } from "@/types/admin";
import { BarisPeringkat } from "./services/spk";

export function kelompokkanPerDusun(
  peringkat: ReadonlyArray<BarisPeringkat>,
  urutanDusun: ReadonlyArray<{ id: string; nama: string }>,
): ReadonlyArray<KelompokDusun> {
  return urutanDusun.map((d) => ({
    dusunId: d.id,
    dusunNama: d.nama,
    baris: peringkat
      .filter((p) => p.dusunId === d.id)
      .sort((a, b) => a.peringkatDusun - b.peringkatDusun),
  }));
}
