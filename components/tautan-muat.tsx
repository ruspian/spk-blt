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
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`inline-flex items-center justify-center gap-2 ${className}`}
    >
      {children}
      <Penunjuk />
    </Link>
  );
}
