import { idOnlySchema } from "@/lib/validation";

export const PESAN_ID_TIDAK_DIKENALI =
  "Data tidak dikenali. Muat ulang halaman.";

export function teks(formData: FormData, kunci: string): string {
  const nilai = formData.get(kunci);
  return typeof nilai === "string" ? nilai : "";
}

export function teksOpsional(
  formData: FormData,
  kunci: string,
): string | undefined {
  const nilai = teks(formData, kunci).trim();
  return nilai === "" ? undefined : nilai;
}

// Membaca field "id" dari form; null bila kosong atau tidak valid.
export function bacaId(formData: FormData): string | null {
  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  return parsed.success ? parsed.data.id : null;
}
