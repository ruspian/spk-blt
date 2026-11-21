"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Spinner } from "@/components/icons";

function Isi({
  children,
  teksMuat,
}: {
  children: ReactNode;
  teksMuat: string;
}) {
  const { pending } = useLinkStatus();
  return pending ? (
    <>
      <Spinner className="h-5 w-5" />
      <span>{teksMuat}</span>
    </>
  ) : (
    <>{children}</>
  );
}

export function CtaLink({
  href,
  className,
  teksMuat = "Membuka...",
  children,
}: {
  href: string;
  className: string;
  teksMuat?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={className}>
      <Isi teksMuat={teksMuat}>{children}</Isi>
    </Link>
  );
}
