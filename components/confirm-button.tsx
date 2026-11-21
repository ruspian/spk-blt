"use client";

import type { MouseEvent, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/icons";

export function ConfirmButton({
  pesan,
  className,
  children,
  teksProses = "Memproses...",
}: {
  pesan?: string;
  className: string;
  children: ReactNode;
  teksProses?: string;
}) {
  const { pending } = useFormStatus();

  function saatKlik(event: MouseEvent<HTMLButtonElement>): void {
    if (pesan && !window.confirm(pesan)) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      onClick={saatKlik}
      disabled={pending}
      className={`${className} gap-2 disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? (
        <>
          <Spinner />
          <span>{teksProses}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
