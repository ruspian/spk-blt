import type { ActionResult } from "@/lib/action-result";

const PENANDA = "data-tahan-isian";

function batalkanReset(event: Event): void {
  const form = event.currentTarget;
  if (form instanceof HTMLFormElement && form.hasAttribute(PENANDA)) {
    event.preventDefault();
  }
}

export function pasangTahanIsian(form: HTMLFormElement | null): () => void {
  if (!form) return () => {};
  form.addEventListener("reset", batalkanReset);
  return () => form.removeEventListener("reset", batalkanReset);
}

export function tahanIsianBilaGagal(
  state: ActionResult | null,
): Record<typeof PENANDA, "ya" | undefined> {
  return { [PENANDA]: state && !state.ok ? "ya" : undefined };
}
