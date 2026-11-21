import { ambilHasilPublik } from "@/lib/services/publik";
import { PublicHasil } from "@/components/public-view";

export default async function HasilPublikAsync({
  periodeId,
  dusunId,
  daftarDusun,
  semua,
}: {
  periodeId: string;
  dusunId: string | undefined;
  daftarDusun: ReadonlyArray<{ readonly id: string; readonly nama: string }>;
  semua: boolean;
}) {
  const hasil = await ambilHasilPublik(periodeId, dusunId, daftarDusun, semua);
  return (
    <PublicHasil
      hasil={hasil}
      periodeId={periodeId}
      dusunId={dusunId}
      semua={semua}
    />
  );
}
