import type { ActionResult } from "@/lib/action-result";

/**
 * React 19 mengosongkan form setelah setiap action selesai, termasuk saat
 * server menolak datanya, jadi petugas harus mengetik ulang semuanya.
 * React mematikan sistem event-nya sendiri saat pengosongan itu berjalan,
 * sehingga `onReset` tidak pernah terpanggil. Event reset bawaan browser
 * tetap terkirim, jadi pengosongan dibatalkan lewat listener asli.
 */
const PENANDA = "data-tahan-isian";

function batalkanReset(event: Event): void {
  const form = event.currentTarget;
  if (form instanceof HTMLFormElement && form.hasAttribute(PENANDA)) {
    event.preventDefault();
  }
}

/** Ref untuk `<form>`: memasang dan mencabut listener reset. */
export function pasangTahanIsian(form: HTMLFormElement | null): () => void {
  if (!form) return () => {};
  form.addEventListener("reset", batalkanReset);
  return () => form.removeEventListener("reset", batalkanReset);
}

/** Atribut untuk `<form>`: aktif selama hasil terakhir action gagal. */
export function tahanIsianBilaGagal(
  state: ActionResult | null,
): Record<typeof PENANDA, "ya" | undefined> {
  return { [PENANDA]: state && !state.ok ? "ya" : undefined };
}
