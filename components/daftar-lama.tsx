"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";

type Simpanan = MutableRefObject<ReactNode | null>;

const KonteksDaftar = createContext<Simpanan | null>(null);

/**
 * Menyimpan daftar yang terakhir tampil selama halaman ini terbuka. Berada di
 * atas Suspense yang berganti `key`, jadi simpanannya tidak ikut hilang saat
 * pencarian diganti.
 */
export function PemegangDaftarLama({ children }: { children: ReactNode }) {
  const simpanan = useRef<ReactNode | null>(null);
  return (
    <KonteksDaftar.Provider value={simpanan}>{children}</KonteksDaftar.Provider>
  );
}

/** Bungkus isi daftar: mengingat hasil yang sudah tampil. */
export function IngatDaftar({ children }: { children: ReactNode }) {
  const simpanan = useContext(KonteksDaftar);
  useEffect(() => {
    if (simpanan) simpanan.current = children;
  }, [simpanan, children]);
  return <>{children}</>;
}

/**
 * Fallback Suspense: selama hasil baru dimuat, daftar sebelumnya tetap terlihat
 * (agak pudar dan tidak bisa diklik). Skeleton hanya dipakai saat belum ada
 * daftar sebelumnya.
 */
export function DaftarSementara({ skeleton }: { skeleton: ReactNode }) {
  const simpanan = useContext(KonteksDaftar);
  // Diambil sekali saat render agar tidak berubah selama menunggu
  const [lama] = useState<ReactNode | null>(() => simpanan?.current ?? null);
  if (lama === null) return <>{skeleton}</>;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      inert
      className="opacity-60 transition-opacity motion-reduce:transition-none"
    >
      <span className="sr-only">Memuat data warga...</span>
      {lama}
    </div>
  );
}
