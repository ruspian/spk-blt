import { revalidatePath } from "next/cache";
import { hitungUlangPeriodeAktif } from "@/lib/services/spk";

export async function segarkanPerhitungan(): Promise<void> {
  await hitungUlangPeriodeAktif();
  revalidatePath("/admin", "layout");
  revalidatePath("/cek-bansos");
}
