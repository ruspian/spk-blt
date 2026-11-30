import { formatTanggalIndonesia } from "@/lib/age";
import type { InfoBeranda } from "@/types/publik";

export default function InfoKartu({ info }: { info: InfoBeranda | null }) {
  if (!info) {
    return (
      <p className="text-sm">
        Belum ada data yang dipublikasikan. Hasil akan tampil setelah musyawarah
        desa.
      </p>
    );
  }
  return (
    <p className="text-sm">
      Data terbaru:{" "}
      <span className="font-semibold">{info.nama}</span>. Kuota
      penerima {info.totalKuota.toLocaleString("id-ID")} orang di{" "}
      {info.jumlahDusun} dusun
      {info.dihitungPada
        ? `, diperbarui ${formatTanggalIndonesia(info.dihitungPada)}`
        : ""}
      .
    </p>
  );
}
