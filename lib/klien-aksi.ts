import { unstable_rethrow } from "next/navigation";

async function sesiSudahHabis(): Promise<boolean> {
  try {
    const respons = await fetch("/api/auth/session", { cache: "no-store" });
    return respons.ok && (await respons.json()) === null;
  } catch {
    return false;
  }
}

export async function panggilAksi<T extends object>(
  aksi: (formData: FormData) => Promise<T>,
  formData: FormData,
  cadangan: T,
): Promise<T> {
  try {
    return { ...(await aksi(formData)) };
  } catch (error) {
    unstable_rethrow(error);
    if (await sesiSudahHabis()) window.location.assign("/login");
    return { ...cadangan };
  }
}
