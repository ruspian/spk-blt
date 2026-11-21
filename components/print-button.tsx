"use client";

import { btnPrimary } from "@/components/ui";

export function PrintButton({ label = "Simpan PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`${btnPrimary} no-print`}
    >
      {label}
    </button>
  );
}
