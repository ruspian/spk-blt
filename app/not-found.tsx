import Link from "next/link";
import { LembarPesan } from "@/components/lembar-pesan";
import { btnPrimary, btnSecondary } from "@/components/ui";

export default function TidakDitemukan() {
  return (
    <main className="flex min-h-dvh items-center px-4 py-10">
      <LembarPesan
        cap="KOSONG"
        judul="Halaman tidak ditemukan"
        pesan="Alamat yang dibuka tidak ada atau sudah dipindahkan."
        aksi={
          <>
            <Link href="/" className={btnPrimary}>
              Ke beranda
            </Link>
            <Link href="/cek-penerima" className={btnSecondary}>
              Lihat penerima BLT
            </Link>
          </>
        }
      />
    </main>
  );
}
