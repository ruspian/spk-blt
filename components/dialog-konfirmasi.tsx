"use client";

import { useId, type MouseEvent, type Ref, type SyntheticEvent } from "react";
import { Spinner } from "@/components/icons";
import { btnPrimary, btnSecondary } from "@/components/ui";

/**
 * Kotak konfirmasi untuk tindakan yang tidak bisa dibatalkan.
 * Harus dirender di dalam <form>: tombol "ya" bertipe submit, sehingga
 * server action milik form tersebut yang dijalankan.
 */
export function DialogKonfirmasi({
  ref,
  refBatal,
  judul,
  pesan,
  labelYa,
  teksProses,
  sedangProses,
  galat,
  saatBatal,
  saatDitutup,
}: {
  ref: Ref<HTMLDialogElement>;
  refBatal: Ref<HTMLButtonElement>;
  judul: string;
  pesan: string;
  labelYa: string;
  teksProses: string;
  sedangProses: boolean;
  /** Pesan gagal dari percobaan terakhir */
  galat?: string;
  saatBatal: () => void;
  /** Dipanggil setiap kotak tertutup: tombol Batal, Esc, atau klik latar */
  saatDitutup?: () => void;
}) {
  const idJudul = useId();
  const idPesan = useId();

  // Tombol Esc: ditahan selama proses berjalan agar statusnya tetap terlihat
  function saatEsc(event: SyntheticEvent<HTMLDialogElement>): void {
    if (sedangProses) event.preventDefault();
  }

  // Klik di area gelap (di luar kotak) sama dengan Batal
  function saatKlikLatar(event: MouseEvent<HTMLDialogElement>): void {
    if (event.target === event.currentTarget && !sedangProses) saatBatal();
  }

  return (
    // Jangan beri kelas display (flex/grid) pada <dialog>: saat tertutup harus tetap tersembunyi
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={idJudul}
      aria-describedby={idPesan}
      onCancel={saatEsc}
      onClose={saatDitutup}
      onClick={saatKlikLatar}
      className="dialog-konfirmasi no-print m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto rounded-sm border-2 border-garis bg-panel p-0 text-left text-teks"
    >
      <div className="whitespace-normal border-t-[6px] border-karat p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h2
            id={idJudul}
            className="min-w-0 font-judul text-xl font-semibold text-teks"
          >
            {judul}
          </h2>
          <span
            aria-hidden="true"
            className="shrink-0 -rotate-6 select-none border-2 border-karat px-2 font-piksel text-base font-bold leading-7 text-karat"
          >
            HAPUS
          </span>
        </div>

        <div id={idPesan} className="mt-3 space-y-2">
          <p className="wrap-break-word text-sm text-teks">{pesan}</p>
          <p className="text-sm text-teks-redup">
            Data yang sudah dihapus tidak bisa dikembalikan.
          </p>
        </div>

        {galat && !sedangProses ? (
          <p
            role="alert"
            className="mt-3 wrap-break-word border-2 border-karat bg-latar p-3 text-sm font-semibold text-teks"
          >
            {galat}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-garis-halus pt-4 sm:flex-row sm:justify-end">
          <button
            ref={refBatal}
            type="button"
            onClick={saatBatal}
            disabled={sedangProses}
            className={`${btnSecondary} disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-28`}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={sedangProses}
            className={`${btnPrimary} gap-2 disabled:hover:border-karat disabled:hover:bg-karat sm:min-w-36`}
          >
            {sedangProses ? (
              <>
                <Spinner />
                <span>{teksProses}</span>
              </>
            ) : galat ? (
              "Coba lagi"
            ) : (
              labelYa
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}
