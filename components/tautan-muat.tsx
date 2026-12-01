"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Spinner } from "@/components/icons";

function Penunjuk() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner className="h-3.5 w-3.5" /> : null;
}

export function TautanMuat({
  href,
  className = "",
  aktif = false,
  prefetch,
  gulir = false,
  children,
}: {
  href: string;
  className?: string;
  /** Tandai sebagai pilihan yang sedang dipakai (filter) */
  aktif?: boolean;
  /** false untuk tautan yang berulang di tiap baris daftar */
  prefetch?: boolean;
  /** true bila membuka halaman lain yang harus mulai dari atas */
  gulir?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={gulir}
      prefetch={prefetch}
      aria-current={aktif ? "true" : undefined}
      className={`inline-flex items-center justify-center gap-2 ${className}`}
    >
      {children}
      <Penunjuk />
    </Link>
  );
}
