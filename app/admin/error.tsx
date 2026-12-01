"use client";

import { GalatHalaman, type PropsGalat } from "@/components/galat-halaman";

// Tampil di dalam kerangka admin, jadi sidebar tetap bisa dipakai
export default function GalatAdmin(props: PropsGalat) {
  return (
    <div className="py-6">
      <GalatHalaman
        {...props}
        hrefKembali="/admin"
        teksKembali="Ke ringkasan"
      />
    </div>
  );
}
