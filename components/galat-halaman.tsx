"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";
import { LembarPesan } from "@/components/lembar-pesan";
import { btnPrimary, btnSecondary } from "@/components/ui";

export interface PropsGalat {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}

export function GalatHalaman({
  error,
  reset,
  hrefKembali,
  teksKembali,
}: PropsGalat & { hrefKembali: string; teksKembali: string }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function cobaLagi(): void {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <LembarPesan
      cap="GAGAL"
      judul="Halaman gagal dimuat"
      pesan="Terjadi kendala saat mengambil data. Coba lagi beberapa saat."
      catatan={error.digest ? `Kode Error: ${error.digest}` : undefined}
      aksi={
        <>
          <button type="button" onClick={cobaLagi} className={btnPrimary}>
            Coba lagi
          </button>
          <Link href={hrefKembali} className={btnSecondary}>
            {teksKembali}
          </Link>
        </>
      }
    />
  );
}
