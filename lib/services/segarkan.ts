import { revalidatePath } from "next/cache";
import { hitungUlangPeriodeAktif } from "@/lib/services/spk";

// Memberi tahu Next.js bahwa halaman admin dan halaman publik perlu dimuat ulang.
export function segarkanHalaman(): void {
  revalidatePath("/admin", "layout");
  revalidatePath("/cek-penerima");
}

// Hitung ulang periode aktif lalu segarkan halaman.
export async function segarkanPerhitungan(): Promise<void> {
  await hitungUlangPeriodeAktif();
  segarkanHalaman();
}

// Dipakai sesudah menyimpan data: hitung ulang periode aktif lalu segarkan.
// Mengembalikan true bila penghitungan berhasil. Bila gagal, halaman tetap
// disegarkan (agar data yang baru tersimpan terlihat) dan hasilnya false.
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
