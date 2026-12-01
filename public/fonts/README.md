# Huruf Big Pixel

Aplikasi ini memakai **Big Pixel** (StudioTypo) sebagai huruf utama. Berkas
hurufnya sengaja **tidak disimpan di repo** karena versi gratisnya berlisensi
demo / pemakaian pribadi, sedangkan repo ini publik.

## Cara memasang

1. Unduh dari https://www.dafont.com/big-pixel.font lalu ekstrak.
2. Salin `Big Pixel demo.otf` ke folder ini, sehingga letaknya:

   ```
   public/fonts/Big Pixel demo.otf
   ```

3. Jalankan ulang `npm run dev` (atau `npm run build` untuk produksi).

Lakukan juga di server produksi: berkas ini harus ikut terunggah ke folder
`public/fonts/` di sana.

Catatan: pada versi demo, glyph titik (.) berupa kotak watermark, jadi tanda
titik sengaja diambil dari huruf cadangan lewat `unicode-range`. Jika Anda
membeli lisensi penuh, baris `unicode-range` di `app/globals.css` boleh dihapus.

Bila berkas belum ada, aplikasi tetap jalan dan memakai huruf cadangan
(Fraunces / Plus Jakarta Sans). Angka data tetap IBM Plex Mono, dan cetak
laporan tetap memakai huruf biasa supaya jelas di kertas.

## Lisensi

Pemakaian untuk kepentingan komersial membutuhkan lisensi dari StudioTypo.
Periksa dulu apakah penggunaan di sistem desa/instansi termasuk komersial
sebelum dipublikasikan.
