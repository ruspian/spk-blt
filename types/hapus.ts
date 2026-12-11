export type HasilHapus =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly error: string;
      readonly sudahTerhapus?: boolean;
    };
