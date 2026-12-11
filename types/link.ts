import type { ReactNode } from "react";

export type IsiProps = {
  children: ReactNode;
  teksMuat: string;
};

export type CtaLinkProps = {
  href: string;
  className: string;
  teksMuat?: string;
  children: ReactNode;
};
