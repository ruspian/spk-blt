import {
  Fraunces,
  IBM_Plex_Mono,
  Pixelify_Sans,
  Plus_Jakarta_Sans,
} from "next/font/google";

// Tipografi sesuai DESIGN.md bagian 3. next/font mengunduh file huruf saat
// build, lalu menyajikannya dari server aplikasi sendiri.
export const fontJudul = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const fontTeks = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const fontAngka = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

// DESIGN.md bagian 7: huruf piksel hanya untuk aksen judul, label tahap, dan cap
// stempel. Tidak dipakai untuk paragraf atau isian. Tanpa preload karena hanya
// muncul di beranda.
export const fontPiksel = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixelify",
  display: "swap",
  preload: false,
});
