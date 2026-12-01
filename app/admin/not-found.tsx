import Link from "next/link";
import { LembarPesan } from "@/components/lembar-pesan";
import { btnPrimary } from "@/components/ui";

// Dipakai saat data (periode, kriteria, atau warga) yang dibuka sudah tidak ada
export default function DataTidakDitemukan() {
  return (
    <div className="py-6">
      <LembarPesan
        cap="KOSONG"
        judul="Data tidak ditemukan"
        pesan="Data ini mungkin sudah dihapus, atau alamatnya keliru."
        aksi={
          <Link href="/admin" className={btnPrimary}>
            Ke ringkasan
          </Link>
        }
      />
    </div>
  );
}
