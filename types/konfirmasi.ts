import type { ReactNode, Ref } from "react";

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
