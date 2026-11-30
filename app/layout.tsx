import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontAngka, fontJudul, fontPiksel, fontTeks } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPK BLT Desa Banuroja",
  description:
    "Sistem Pendukung Keputusan Kelayakan Penerima Bantuan Langsung Tunai Desa Banuroja dengan Metode Weighted Product",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${fontJudul.variable} ${fontTeks.variable} ${fontAngka.variable} ${fontPiksel.variable}`}
    >
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
