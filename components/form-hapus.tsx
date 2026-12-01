"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { btnDanger } from "@/components/ui";
import { panggilAksi } from "@/lib/klien-aksi";
import type { HasilHapus } from "@/types/hapus";

const GAGAL_TERHUBUNG: HasilHapus = {
  ok: false,
  error:
    "Server tidak bisa dihubungi, jadi hasil hapus belum bisa dipastikan. Periksa koneksi internet lalu coba lagi.",
};

/** Form hapus satu baris; pesan gagal ditampilkan di kotak konfirmasinya */
export function FormHapus({
  aksi,
  id,
  judul,
  pesan,
  className,
  classTombol = btnDanger,
}: {
  aksi: (formData: FormData) => Promise<HasilHapus>;
  id: string;
  judul: string;
  pesan: string;
  className?: string;
  classTombol?: string;
}) {
  const router = useRouter();
  const [hasil, kirim] = useActionState(
    (_sebelumnya: HasilHapus | null, formData: FormData) =>
      panggilAksi(aksi, formData, GAGAL_TERHUBUNG),
    null,
  );
  const [sudahDibaca, setSudahDibaca] = useState<HasilHapus | null>(null);
  const gagal = hasil && !hasil.ok && hasil !== sudahDibaca ? hasil : null;

  function saatKotakDitutup(): void {
    if (!gagal) return;
    setSudahDibaca(gagal);
    // Daftar di layar sudah usang kalau barisnya ternyata sudah terhapus
    if (gagal.sudahTerhapus) router.refresh();
  }

  return (
    <form action={kirim} className={className}>
      <input type="hidden" name="id" value={id} />
      <ConfirmButton
        judul={judul}
        pesan={pesan}
        galat={gagal?.error}
        saatDitutup={saatKotakDitutup}
        className={classTombol}
      >
        Hapus
      </ConfirmButton>
    </form>
  );
}
