import { formatTanggalIndonesia } from "@/lib/age";
import { InfoBeranda } from "@/lib/services/publik";

export default function InfoKartu({ info }: { info: InfoBeranda | null }) {
  if (!info) {
    return (
      <p className="text-sm leading-relaxed text-emerald-100/90">
        Belum ada data yang dipublikasikan. Hasil akan tampil setelah musyawarah
        desa.
      </p>
    );
  }
  return (
    <p className="text-sm leading-relaxed text-emerald-100/90">
      Data terbaru:{" "}
      <span className="font-semibold text-white">{info.nama}</span>. Kuota
      penerima {info.totalKuota.toLocaleString("id-ID")} orang di{" "}
      {info.jumlahDusun} dusun
      {info.dihitungPada
        ? `, diperbarui ${formatTanggalIndonesia(info.dihitungPada)}`
        : ""}
      .
    </p>
  );
}
