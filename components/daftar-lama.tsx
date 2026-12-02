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

export function PemegangDaftarLama({ children }: { children: ReactNode }) {
  const simpanan = useRef<ReactNode | null>(null);
  return (
    <KonteksDaftar.Provider value={simpanan}>{children}</KonteksDaftar.Provider>
  );
}

export function IngatDaftar({ children }: { children: ReactNode }) {
  const simpanan = useContext(KonteksDaftar);
  useEffect(() => {
    if (simpanan) simpanan.current = children;
  }, [simpanan, children]);
  return <>{children}</>;
}

export function DaftarSementara({ skeleton }: { skeleton: ReactNode }) {
  const simpanan = useContext(KonteksDaftar);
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
