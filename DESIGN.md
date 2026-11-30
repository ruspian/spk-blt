# DESIGN.md — Redesign `spk-blt` (Retro Editorial & Data Index)

## 1. Arah Visual & Karakter

- **Gaya utama:** Retro Editorial & Lembar Arsip Data — terasa seperti buku catatan/arsip resmi desa yang tertata rapi, berwibawa, dan modern secara fungsional.
- **Prinsip utama:** Kejelasan data kelayakan BLT dan transparansi kriteria/bobot Weighted Product tetap nomor satu, dibungkus tampilan retro yang hangat dan terstruktur.

## 2. Palet Warna & Permukaan

- **Latar belakang utama (kertas arsip):** `#F4EFE6`
- **Permukaan panel / kartu / tabel:** `#FBF9F5`
- **Permukaan sekunder / strip info:** `#EAE3D5`
- **Garis batas (border) tegas & halus:** `#1F1D1A` (untuk aksen bingkai/indikator aktif) dan `#CFC6B4` (untuk garis pemisah halus)
- **Teks utama:** `#1A1815`
- **Teks sekunder / label:** `#5C564C`
- **Warna aksen utama (retro terracotta / rust):** `#B44323`
- **Warna aksen pendukung (pine / sage gelap untuk status layak/valid):** `#1E5B46`

## 3. Tipografi

- **Heading / Display (Retro):** `Fraunces` atau `Newsreader` (semi-bold / bold, `line-height` rapat `1.15`) untuk judul halaman, judul landing, dan tajuk bagian.
- **Body & Form / UI:** `Plus Jakarta Sans` atau `DM Sans` (`clamp(0.95rem, 1vw, 1.05rem)`, `line-height` `1.6`) agar teks formulir, kriteria, dan keterangan mudah dibaca.
- **Angka, Kode, Skor WP & Bobot:** `JetBrains Mono` atau `IBM Plex Mono` untuk nilai bobot kriteria, vektor $S$ / $V$, peringkat, dan ID data agar sejajar dan presisi.

## 4. Karakter Sidebar yang Berbeda

- **Bentuk & gaya:** Bukan sidebar polos berbayang abu-abu biasa — gunakan gaya **lembar indeks arsip** dengan border kanan tegas (`border-r`), nomor urut/kode bagian kecil di tiap menu, serta penanda blok/aksen warna saat menu aktif.
- **Isi ringkas:** Identitas sistem (`SPK-BLT`), navigasi utama (ringkasan/landing, data warga, kriteria & bobot WP, hasil perangkingan, serta akses rute publik warga), dan status ringkas tanpa memenuhi layar.
- **Responsif:**
  - **HP (< 768px):** Drawer geser dari kiri dengan backdrop gelap halus, tombol toggle jelas (tinggi minimal `44px`), dan konten utama satu kolom penuh tanpa overflow horizontal.
  - **Desktop (>= 1024px):** Sidebar tetap/proporsional di sisi kiri (`w-64` atau `w-72`), area utama di kanan dengan padding lega (`px-6 lg:px-10`).

## 5. Animasi di Landing Page

- **Gerak pembuka (hero & ringkasan):** Fade + sedikit slide (`y: 12–16px`) berurutan (_stagger_ ringan `60ms–90ms`) saat halaman dimuat.
- **Elemen hidup:** Indikator alur/tahapan atau kartu sorotan punya transisi halus saat _hover_ (`border-color`, `transform` tipis) dan indikator aktif yang mulus, tanpa memantul berlebihan atau menganggu bacaan.
- **Aksesibilitas:** Selalu hormati `prefers-reduced-motion: reduce`.

## 6. Batasan Teknis & Keamanan Redesign

- Jaga agar seluruh perhitungan Weighted Product, manajemen kriteria dinamis, autentikasi/akses admin tunggal, dan rute publik warga dari `spk-blt` tetap berjalan sesuai alurnya.
- Gunakan `min-h-dvh`, hindari `overflow-x` bocor di layar kecil, dan jangan gunakan `any` pada kode TypeScript.

## 7. Tipografi Tambahan (Retro Pixel Accent)

- **Big Pixel Display / Stamp Accent:** Gunakan font piksel berkarakter tebal (misalnya `Silkscreen`, `Press Start 2P`, atau `Pixelify Sans`) khusus untuk aksen judul tertentu, label tahap, atau cap stempel kelayakan—jangan dipakai untuk paragraf panjang atau formulir isian agar tetap mudah dibaca.
- **Body & Angka/Skor:** Pertahankan font baca yang jelas untuk isi/keterangan dan font monospace untuk nilai bobot, skor, atau peringkat.
