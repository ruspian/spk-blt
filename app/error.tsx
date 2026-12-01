"use client";

import { GalatHalaman, type PropsGalat } from "@/components/galat-halaman";

export default function Galat(props: PropsGalat) {
  return (
    <main className="flex min-h-dvh items-center px-4 py-10">
      <GalatHalaman {...props} hrefKembali="/" teksKembali="Ke beranda" />
    </main>
  );
}
