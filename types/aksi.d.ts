/** Hasil server action yang dijalankan dari satu tombol */
export type HasilAksi =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string };
