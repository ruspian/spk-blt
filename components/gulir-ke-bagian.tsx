"use client";

import { useEffect } from "react";

export function GulirKeBagian({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    document.getElementById(id)?.scrollIntoView();
  }, [id]);

  return null;
}
