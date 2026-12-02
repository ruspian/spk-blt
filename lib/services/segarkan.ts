import { revalidatePath } from "next/cache";
import { hitungUlangPeriodeAktif } from "@/lib/services/spk";

function segarkanHalaman(): void {
  revalidatePath("/admin", "layout");
  revalidatePath("/cek-penerima");
}

// Hitung ulang periode aktif lalu segarkan halaman.
export async function segarkanPerhitungan(): Promise<void> {
  await hitungUlangPeriodeAktif();
  segarkanHalaman();
}

// Segarkan perhitungan, bila gagal segarkan halaman.
export async function segarkanSesudahSimpan(): Promise<boolean> {
  try {
    await segarkanPerhitungan();
    return true;
  } catch (error) {
    console.error(error);
    segarkanHalaman();
    return false;
  }
}
