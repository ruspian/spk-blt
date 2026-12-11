// Jumlah baris peringkat per dusun yang ditampilkan pada tampilan ringkas.
export const BATAS_BARIS_RINGKAS = 50;

// Batas baris yang ditampilkan: minimal BATAS_BARIS_RINGKAS, tetapi baris yang
// wajib terlihat (penerima dan cadangan) tidak pernah terpotong.
export function batasBarisTampil(wajibTampil: number): number {
  return Math.max(BATAS_BARIS_RINGKAS, wajibTampil);
}
