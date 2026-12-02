export type HasilHapus =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly error: string;
      readonly sudahTerhapus?: boolean;
    };

export type ConfirmButtonProps = {
  pesan?: string;
  judul?: string;
  labelYa?: string;
  className: string;
  children: ReactNode;
  teksProses?: string;
  galat?: string;
  saatDitutup?: () => void;
};
