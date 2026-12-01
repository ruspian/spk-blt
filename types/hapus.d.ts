/** Hasil server action hapus, dibaca oleh kotak konfirmasi */
export type HasilHapus =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly error: string;
      /** Barisnya sudah terhapus, tetapi langkah sesudahnya gagal */
      readonly sudahTerhapus?: boolean;
    };
