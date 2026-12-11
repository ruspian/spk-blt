export type HasilAksi =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string };
