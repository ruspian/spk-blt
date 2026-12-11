import type { StatusKelayakan } from "@/types/wp";

// True bila baris ke-`indeks` adalah baris terakhir dari statusnya, yaitu
// status baris berikutnya berbeda. Dipakai untuk menggambar garis pemisah
// antara penerima, cadangan, dan tidak layak.
export function adaBatasStatus(
  baris: ReadonlyArray<{ readonly status: StatusKelayakan }>,
  indeks: number,
): boolean {
  const berikut = baris[indeks + 1];
  return berikut !== undefined && berikut.status !== baris[indeks]?.status;
}
