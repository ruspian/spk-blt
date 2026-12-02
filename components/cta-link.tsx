"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { Spinner } from "@/components/icons";
import { CtaLinkProps, IsiProps } from "@/types/link";

function Isi({ children, teksMuat }: IsiProps) {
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
}: CtaLinkProps) {
  return (
    <Link href={href} className={className}>
      <Isi teksMuat={teksMuat}>{children}</Isi>
    </Link>
  );
}
