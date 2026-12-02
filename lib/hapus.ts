import { Prisma } from "@prisma/client";
import type { HasilHapus } from "@/types/hapus";

export async function jalankanHapus({
  namaData,
  hapus,
  segarkan,
}: {
  namaData: string;
  hapus: () => Promise<unknown>;
  segarkan: () => Promise<void> | void;
}): Promise<HasilHapus> {
  try {
    await hapus();
  } catch (error) {
    if (
      !(
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      )
    ) {
      console.error(error);
      return {
        ok: false,
        error: `${namaData} belum terhapus karena ada gangguan pada server atau database. Coba lagi sebentar lagi.`,
      };
    }
  }

  try {
    await segarkan();
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      sudahTerhapus: true,
      error: `${namaData} sudah terhapus, tetapi peringkat belum berhasil dihitung ulang. Tekan "Coba lagi" untuk menghitung ulang.`,
    };
  }
  return { ok: true };
}
