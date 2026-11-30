"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { StatusPeriodeAktif } from "@/types/admin";
import { IsiSidebar } from "./sidebar";

/** Sama dengan breakpoint "lg" Tailwind: sidebar menetap mulai lebar ini. */
const KUERI_DESKTOP = "(min-width: 1024px)";

export function AdminShell({
  nama,
  children,
  mulaiTerbuka = false,
  periodeAktif,
}: {
  nama: string;
  children: ReactNode;
  mulaiTerbuka?: boolean;
  periodeAktif?: StatusPeriodeAktif | null;
}) {
  const pathname = usePathname() ?? "";
  const [terbuka, setTerbuka] = useState<boolean>(mulaiTerbuka);
  const tombolBuka = useRef<HTMLButtonElement>(null);
  const tombolTutup = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setTerbuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!terbuka) return;
    const pemicu = tombolBuka.current;
    tombolTutup.current?.focus({ preventScroll: true });

    const tutupDenganEsc = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setTerbuka(false);
    };
    // Layar dilebarkan saat drawer terbuka: tutup agar kunci gulir dilepas
    const layarDesktop = window.matchMedia(KUERI_DESKTOP);
    const tutupDiDesktop = (event: MediaQueryListEvent): void => {
      if (event.matches) setTerbuka(false);
    };

    document.addEventListener("keydown", tutupDenganEsc);
    layarDesktop.addEventListener("change", tutupDiDesktop);
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tutupDenganEsc);
      layarDesktop.removeEventListener("change", tutupDiDesktop);
      document.body.style.overflow = overflowSebelumnya;
      pemicu?.focus({ preventScroll: true });
    };
  }, [terbuka]);

  const tutup = (): void => setTerbuka(false);

  return (
    <div className="min-h-dvh bg-arsip print:min-h-0 print:bg-white">
      {/* Bilah atas HP & tablet. "inert" menahan fokus tetap di dalam drawer */}
      <header
        inert={terbuka}
        className="no-print sticky top-0 z-30 flex items-center gap-3 border-b-2 border-garis bg-panel px-4 py-2 font-ui text-teks lg:hidden"
      >
        <button
          ref={tombolBuka}
          type="button"
          onClick={() => setTerbuka(true)}
          aria-label="Buka menu"
          aria-expanded={terbuka}
          aria-controls="menu-geser"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-garis px-3 text-sm font-semibold transition-colors duration-200 hover:bg-strip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-garis motion-reduce:transition-none"
        >
          <Icon nama="menu" className="h-5 w-5" />
          Menu
        </button>
        <div className="min-w-0">
          <p className="truncate font-judul text-lg font-bold leading-[1.15]">
            SPK-BLT
          </p>
          <p className="truncate text-xs text-teks-redup">Desa Banuroja</p>
        </div>
      </header>

      {/* Sidebar desktop */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 border-r-2 border-garis lg:block">
        <IsiSidebar
          nama={nama}
          pathname={pathname}
          saatPilih={tutup}
          periodeAktif={periodeAktif}
        />
      </aside>

      {/* Drawer HP & tablet: saat tertutup tidak memakan ruang konten */}
      <div
        className={`no-print fixed inset-0 z-40 lg:hidden ${terbuka ? "" : "pointer-events-none"}`}
        inert={!terbuka}
      >
        <button
          type="button"
          aria-label="Tutup menu"
          tabIndex={-1}
          onClick={tutup}
          className={`absolute inset-0 bg-teks/50 transition-opacity duration-300 motion-reduce:transition-none ${
            terbuka ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="menu-geser"
          role="dialog"
          aria-modal="true"
          aria-label="Menu admin"
          className={`absolute inset-y-0 left-0 w-72 max-w-[85%] border-r-2 border-garis transition-transform duration-300 ease-out motion-reduce:transition-none ${
            terbuka ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
        >
          <IsiSidebar
            nama={nama}
            pathname={pathname}
            saatPilih={tutup}
            periodeAktif={periodeAktif}
          />
          <button
            ref={tombolTutup}
            type="button"
            onClick={tutup}
            aria-label="Tutup menu"
            className="absolute right-3 top-4 inline-flex h-11 w-11 items-center justify-center border border-garis bg-panel text-teks hover:bg-strip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-garis"
          >
            <Icon nama="tutup" className="h-5 w-5" />
          </button>
        </aside>
      </div>

      <div inert={terbuka} className="lg:pl-64 print:pl-0">
        <main className="mx-auto min-w-0 max-w-6xl px-4 py-6 md:px-6 lg:px-10 print:px-4">
          {children}
        </main>
      </div>
    </div>
  );
}
