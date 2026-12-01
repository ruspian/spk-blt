"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
  // Kotak baru dibuat saat diperlukan: daftar panjang tidak memuat puluhan kotak tersembunyi
  const [dibuka, setDibuka] = useState(false);
  const teks = teksProses ?? (pesan ? "Menghapus..." : "Memproses...");

  // Setelah proses selesai: kotak ditutup bila berhasil, tetap terbuka bila gagal
  useEffect(() => {
    if (sebelumnyaProses.current && !pending) {
      if (galat) refBatal.current?.focus();
      else refDialog.current?.close();
    }
    sebelumnyaProses.current = pending;
  }, [pending, galat]);

  useEffect(() => {
    if (!dibuka) return;
    refDialog.current?.showModal();
    // Fokus awal di "Batal" agar menekan Enter tidak langsung menghapus
    refBatal.current?.focus();
  }, [dibuka]);

  function saatKotakTertutup(): void {
    setDibuka(false);
    saatDitutup?.();
  }

  function tutupKonfirmasi(): void {
    refDialog.current?.close();
  }

  return (
    <>
      <button
        type={pesan ? "button" : "submit"}
        onClick={pesan ? () => setDibuka(true) : undefined}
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

      {pesan && dibuka ? (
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
          saatDitutup={saatKotakTertutup}
        />
      ) : null}
    </>
  );
}
