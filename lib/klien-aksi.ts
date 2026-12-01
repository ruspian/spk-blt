import { unstable_rethrow } from "next/navigation";

/** true hanya bila server menjawab dan menyatakan tidak ada sesi login */
async function sesiSudahHabis(): Promise<boolean> {
  try {
    const respons = await fetch("/api/auth/session", { cache: "no-store" });
    return respons.ok && (await respons.json()) === null;
  } catch {
    return false;
  }
}

/**
 * Memanggil server action dari browser. Bila jawabannya tidak sampai, hasil
 * `cadangan` yang dipakai, sehingga halaman tidak berganti menjadi halaman galat.
 */
export async function panggilAksi<T extends object>(
  aksi: (formData: FormData) => Promise<T>,
  formData: FormData,
  cadangan: T,
): Promise<T> {
  try {
    // Salinan baru agar galat yang sama tetap tampil lagi setelah dicoba ulang
    return { ...(await aksi(formData)) };
  } catch (error) {
    unstable_rethrow(error); // pengalihan dari server action tetap berjalan
    // Middleware menolak kiriman bila sesi habis: antar ke halaman login
    if (await sesiSudahHabis()) window.location.assign("/login");
    return { ...cadangan };
  }
}
