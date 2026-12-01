"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { panggilAksi } from "@/lib/klien-aksi";
import type { HasilAksi } from "@/types/aksi";

const GAGAL_TERHUBUNG: HasilAksi = {
  ok: false,
  error:
    "Server tidak bisa dihubungi, jadi hasilnya belum bisa dipastikan. Periksa koneksi internet, muat ulang halaman, lalu coba lagi.",
};

const Lapor = createContext<((pesan: string | null) => void) | null>(null);

/**
 * Membungkus sekelompok tombol aksi dan menampilkan pesan gagalnya. Pesan
 * disimpan di sini (bukan di tiap form) supaya tetap tampil walau tombolnya
 * hilang setelah halaman disegarkan. Tidak menambah elemen pembungkus.
 */
export function GrupAksi({ children }: { children: ReactNode }) {
  const [pesan, setPesan] = useState<string | null>(null);
  return (
    <Lapor.Provider value={setPesan}>
      {children}
      {pesan ? (
        <p
          role="alert"
          className="no-print order-last col-span-2 w-full basis-full wrap-break-word border-2 border-karat bg-panel p-3 text-left text-sm font-semibold text-teks"
        >
          {pesan}
        </p>
      ) : null}
    </Lapor.Provider>
  );
}

/** Pengganti <form> untuk server action yang mengembalikan HasilAksi */
export function FormAksi({
  aksi,
  children,
}: {
  aksi: (formData: FormData) => Promise<HasilAksi>;
  children: ReactNode;
}) {
  const laporkan = useContext(Lapor);
  if (!laporkan) throw new Error("FormAksi harus berada di dalam GrupAksi.");

  async function kirim(formData: FormData): Promise<void> {
    laporkan?.(null);
    const hasil = await panggilAksi(aksi, formData, GAGAL_TERHUBUNG);
    if (!hasil.ok) laporkan?.(hasil.error);
  }

  // `contents`: tombol ikut tata letak induknya sehingga pesan bisa selebar penuh
  return (
    <form action={kirim} className="contents">
      {children}
    </form>
  );
}
