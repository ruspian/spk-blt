"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { IsiSidebar } from "./sidebar";

export function AdminShell({
  nama,
  children,
  mulaiTerbuka = false,
}: {
  nama: string;
  children: ReactNode;
  mulaiTerbuka?: boolean;
}) {
  const pathname = usePathname() ?? "";
  const [terbuka, setTerbuka] = useState<boolean>(mulaiTerbuka);

  useEffect(() => {
    setTerbuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!terbuka) return;
    const tutupDenganEsc = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setTerbuka(false);
    };
    document.addEventListener("keydown", tutupDenganEsc);
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tutupDenganEsc);
      document.body.style.overflow = overflowSebelumnya;
    };
  }, [terbuka]);

  const tutup = (): void => setTerbuka(false);

  return (
    <div className="min-h-screen">
      {/* tampilan hp */}
      <header className="no-print sticky top-0 z-30 flex items-center gap-3 bg-hutan px-4 py-3 text-white shadow lg:hidden">
        <button
          type="button"
          onClick={() => setTerbuka(true)}
          aria-label="Buka menu"
          aria-expanded={terbuka}
          aria-controls="menu-geser"
          className="-ml-1 inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jagung"
        >
          <Icon nama="menu" className="h-6 w-6" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-base font-bold leading-tight">SPK BLT</p>
          <p className="truncate text-xs text-emerald-200">Desa Banuroja</p>
        </div>
      </header>

      {/* Sidebar desktop */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 bg-hutan lg:block">
        <IsiSidebar nama={nama} pathname={pathname} saatPilih={tutup} />
      </aside>

      {/* Menu hp */}
      <div
        className={`no-print fixed inset-0 z-40 lg:hidden ${terbuka ? "" : "pointer-events-none"}`}
        inert={!terbuka}
      >
        <button
          type="button"
          aria-label="Tutup menu"
          tabIndex={terbuka ? 0 : -1}
          onClick={tutup}
          className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-200 motion-reduce:transition-none ${
            terbuka ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="menu-geser"
          className={`absolute inset-y-0 left-0 w-72 max-w-[85%] bg-hutan shadow-xl transition-transform duration-200 motion-reduce:transition-none ${
            terbuka ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup menu"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md text-emerald-100 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jagung"
          >
            <Icon nama="tutup" className="h-5 w-5" />
          </button>
          <IsiSidebar nama={nama} pathname={pathname} saatPilih={tutup} />
        </aside>
      </div>

      <div className="lg:pl-64 print:pl-0">
        <main className="mx-auto min-w-0 max-w-6xl px-4 py-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
