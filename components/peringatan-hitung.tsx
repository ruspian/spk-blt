import Link from "next/link";
import { Alert } from "@/components/ui";

/**
 * Ditampilkan sesudah simpan bila datanya masuk tetapi hitung ulang gagal,
 * supaya admin tidak menekan Simpan sekali lagi.
 */
export function PeringatanHitung() {
  return (
    <div className="mb-5">
      <Alert jenis="error">
        Data <strong>sudah tersimpan</strong>, jadi tidak perlu disimpan lagi.
        Peringkatnya belum berhasil dihitung ulang. Buka{" "}
        <Link href="/admin/periode" className="font-semibold underline">
          Periode &amp; Kuota
        </Link>
        , lalu tekan Hitung ulang.
      </Alert>
    </div>
  );
}
