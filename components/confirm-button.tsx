"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { DialogKonfirmasi } from "@/components/dialog-konfirmasi";
import { Spinner } from "@/components/icons";

/**
 * Tombol kirim form. Jika diberi `pesan`, tombol membuka kotak konfirmasi dulu
 * dan form baru dikirim setelah tombol "ya" di dalam kotak itu ditekan.
 */
export function ConfirmButton({
  pesan,
  judul = "Hapus data ini?",
  labelYa = "Ya, hapus",
  className,
  children,
  teksProses,
  galat,
  saatDitutup,
}: {
  pesan?: string;
  judul?: string;
  labelYa?: string;
  className: string;
  children: ReactNode;
  teksProses?: string;
  galat?: string;
  saatDitutup?: () => void;
}) {
  const { pending } = useFormStatus();
  const refDialog = useRef<HTMLDialogElement>(null);
  const refBatal = useRef<HTMLButtonElement>(null);
  const sebelumnyaProses = useRef(false);
  const teks = teksProses ?? (pesan ? "Menghapus..." : "Memproses...");

  // Setelah proses selesai: kotak ditutup bila berhasil, tetap terbuka bila gagal
  useEffect(() => {
    if (sebelumnyaProses.current && !pending) {
      if (galat) refBatal.current?.focus();
      else refDialog.current?.close();
    }
    sebelumnyaProses.current = pending;
  }, [pending, galat]);

  function bukaKonfirmasi(): void {
    refDialog.current?.showModal();
    // Fokus awal di "Batal" agar menekan Enter tidak langsung menghapus
    refBatal.current?.focus();
  }

  function tutupKonfirmasi(): void {
    refDialog.current?.close();
  }

  return (
    <>
      <button
        type={pesan ? "button" : "submit"}
        onClick={pesan ? bukaKonfirmasi : undefined}
        aria-haspopup={pesan ? "dialog" : undefined}
        disabled={pending}
        className={`${className} gap-2 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {pending ? (
          <>
            <Spinner />
            <span>{teks}</span>
          </>
        ) : (
          children
        )}
      </button>

      {pesan ? (
        <DialogKonfirmasi
          ref={refDialog}
          refBatal={refBatal}
          judul={judul}
          pesan={pesan}
          labelYa={labelYa}
          teksProses={teks}
          sedangProses={pending}
          galat={galat}
          saatBatal={tutupKonfirmasi}
          saatDitutup={saatDitutup}
        />
      ) : null}
    </>
  );
}
