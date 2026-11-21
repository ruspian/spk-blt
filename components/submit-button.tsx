"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/icons";
import { btnPrimary } from "@/components/ui";

export function SubmitButton({
  children,
  teksProses = "Menyimpan...",
  className = btnPrimary,
}: {
  children: ReactNode;
  teksProses?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} gap-2`}>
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
