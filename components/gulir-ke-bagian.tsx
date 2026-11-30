"use client";

import { useEffect } from "react";

/**
 * Isi dashboard dimuat belakangan (Suspense), sehingga tautan "#bagian" bisa
 * diproses sebelum elemennya ada. Komponen ini menggulir ulang begitu isi tampil.
 */
export function GulirKeBagian({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    document.getElementById(id)?.scrollIntoView();
  }, [id]);

  return null;
}
