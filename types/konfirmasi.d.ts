export type DialogKonfirmasiProps = {
  ref: Ref<HTMLDialogElement>;
  refBatal: Ref<HTMLButtonElement>;
  judul: string;
  pesan: string;
  labelYa: string;
  teksProses: string;
  sedangProses: boolean;
  galat?: string;
  saatBatal: () => void;
  saatDitutup?: () => void;
};
