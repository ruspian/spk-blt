import Link from "next/link";
import { LembarPesan } from "@/components/lembar-pesan";
import { btnPrimary } from "@/components/ui";

export default function DataTidakDitemukan() {
  return (
    <div className="py-6">
      <LembarPesan
        cap="KOSONG"
        judul="Data tidak ditemukan"
        pesan="Data ini mungkin sudah dihapus, atau alamatnya salah."
        aksi={
          <Link href="/admin" className={btnPrimary}>
            Ke ringkasan
          </Link>
        }
      />
    </div>
  );
}
