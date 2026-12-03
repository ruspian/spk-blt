import { formatTanggalIndonesia } from "@/lib/age";

export default function Pengesahan({
  namaPeriode,
  denganJudul,
}: {
  namaPeriode: string;
  denganJudul: boolean;
}) {
  const dicetakPada = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Makassar",
  });
  return (
    <div
      className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 sm:gap-8 print:grid-cols-2"
      style={{ breakInside: "avoid" }}
    >
      {denganJudul ? (
        <p className="hidden border-t border-garis-halus pt-2 text-xs print:col-span-2 print:block">
          Pengesahan laporan hasil perankingan: {namaPeriode}
        </p>
      ) : null}
      <div>
        <p className="text-xs text-teks-redup">Dicetak: {dicetakPada}</p>
      </div>
      <div className="text-center">
        <p>Banuroja, {formatTanggalIndonesia(new Date())}</p>
        <p className="mt-1">Kepala Desa Banuroja</p>
        <div className="h-20" />
        <p className="border-t border-garis pt-1">
          (.................................)
        </p>
      </div>
    </div>
  );
}
