# SPK Kelayakan Penerima BLT Desa Banuroja — Metode Weighted Product

Next.js 15 (App Router) · TypeScript strict (tanpa `any`) · PostgreSQL + Prisma 6 · Auth.js v5 · Tailwind CSS 4 · Zod

## Struktur penting

```
prisma/schema.prisma        Skema DB (kriteria dinamis, warga, dusun, periode, kuota per dusun, hasil)
prisma/seed.ts              Admin tunggal + 4 dusun + 5 kriteria awal
lib/wp.ts                   Logika inti Weighted Product (TypeScript murni)
lib/age.ts                  Hitung usia & parsing tanggal
lib/validation.ts           Skema Zod untuk semua input
lib/services/spk.ts         Filter usia -> WP -> peringkat per kuota dusun -> simpan hasil
lib/services/publik.ts      Data halaman publik (NIK disamarkan)
auth.config.ts / auth.ts    Auth.js (Credentials, JWT, bcrypt, kunci 15 menit setelah 5x gagal)
middleware.ts               Proteksi /admin/*
app/actions/*.ts            Server Actions: kriteria, warga, periode, login/logout
app/admin/*                 Dashboard & manajemen
app/page.tsx                Halaman sambutan (/) dengan tombol ke data bansos
app/cek-penerima            Halaman publik transparansi (tanpa login)
app/**/loading.tsx          Skeleton tiap halaman (tampil seketika saat berpindah halaman)
components/admin-shell.tsx  Sidebar admin (menetap di desktop, menu geser di HP)
scripts/uji-wp.ts           Uji logika WP tanpa database
```

## Menjalankan di laptop

### 1. Siapkan PostgreSQL lokal

```bash
# masuk ke psql sebagai superuser postgres
sudo -u postgres psql        # Windows: buka "SQL Shell (psql)"
```

```sql
CREATE USER spk_user WITH PASSWORD 'ganti_password_db';
CREATE DATABASE spk_blt_banuroja OWNER spk_user;
-- Prisma migrate butuh hak membuat shadow database:
ALTER USER spk_user CREATEDB;
\q
```

### 2. Pasang dependensi & isi `.env`

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npx auth secret          # atau: openssl rand -base64 32  -> tempel ke AUTH_SECRET
```

Edit `.env`: sesuaikan `DATABASE_URL`, `AUTH_SECRET`, serta `ADMIN_USERNAME` / `ADMIN_PASSWORD` (min. 10 karakter).

### 3. Migrasi & seed

```bash
npx prisma migrate dev --name init   # membuat tabel + generate Prisma Client
npm run db:seed                      # admin, 4 dusun, 5 kriteria awal
```

### 4. Jalankan

```bash
npm run dev
```

- Beranda (sambutan untuk warga): http://localhost:3000/
- Data bansos (publik): http://localhost:3000/cek-penerima
- Admin: http://localhost:3000/login

### 5. Alur pemakaian

1. **Periode & Kuota** → buat periode (tanggal acuan usia, usia minimal 40, jumlah penerima per dusun). Periode pertama otomatis aktif.
2. **Kriteria** → ubah/tambah kriteria & bobot kapan saja; bobot dinormalisasi ulang otomatis.
3. **Data Warga** → input NIK, dusun, tanggal lahir, dan nilai tiap kriteria (angka > 0, mis. skala 1–5).
4. **Dashboard** → lihat bobot ternormalisasi, Vektor S/V, peringkat per dusun, dan warga yang tereliminasi (usia/nilai).
5. **Periode** → klik **Publikasikan** agar hasil tampil di `/cek-penerima`.
6. **Cetak PDF** → tombol *Laporan PDF* (Dashboard / Periode) membuka laporan lengkap berkop desa dengan kolom tanda tangan; halaman publik juga punya tombol *Cetak / Simpan PDF*. Di dialog cetak browser pilih printer **Simpan sebagai PDF** (ukuran A4).

## Pemeriksaan kualitas

```bash
npm run test:wp      # uji logika WP (tanpa DB)
npm run typecheck    # tsc strict (jalankan setelah prisma generate / migrate)
npm run lint         # ESLint: @typescript-eslint/no-explicit-any = error
```

## Keamanan dependensi (`npm audit`)

`package.json` sudah memakai `next-auth@5.0.0-beta.32` (membawa `@auth/core` 0.41.3), `zod@^4`, serta `overrides` untuk `postcss` dan `minimatch`. Sisa 3 temuan *high* ada di rantai CLI Prisma (`prisma` > `@prisma/config` > `deepmerge-ts`): hanya dipakai saat development (migrate/generate), bukan di aplikasi yang berjalan. Perbaikannya butuh Prisma 7 (perubahan besar), jadi sengaja ditunda. **Jangan** menjalankan `npm audit fix --force`.

## Catatan desain

- **Loading**: berpindah halaman menampilkan skeleton lewat `loading.tsx`; menu sidebar dan tombol utama menampilkan spinner selama memuat; semua tombol aksi (hitung ulang, publikasikan, hapus, keluar) nonaktif dan berspinner selama diproses.
- **Filter tanpa "kedip"**: kolom cari/dusun di Data Warga memakai navigasi klien (cari otomatis 0,3 detik setelah berhenti mengetik), kolom tetap di layar dan hanya daftarnya yang menampilkan skeleton lewat `<Suspense key=...>`. Tombol halaman/periode/dusun menampilkan spinner begitu diklik.
- **Performa**: dashboard dan halaman publik menampilkan 50 baris pertama per dusun (penerima + cadangan selalu tampil); sisanya lewat tombol *Tampilkan semua*. Halaman publik hanya mengambil nama/NIK untuk baris yang tampil. Laporan PDF tetap memuat semua baris. Untuk kecepatan sebenarnya, jalankan `npm run build && npm run start` — `npm run dev` jauh lebih lambat karena mengompilasi tiap halaman saat pertama dibuka.
- **Tampilan HP**: di layar < 768px daftar (kriteria, warga, periode, peringkat publik) tampil sebagai kartu; tabel analitis lebar (dashboard, laporan) bisa digeser ke samping di dalam kartunya sehingga halaman tidak melebar. Input memakai ukuran font 16px agar iOS tidak memperbesar layar saat mengetik.
- **Nilai kriteria** harus > 0 karena WP memakai pemangkatan (pangkat negatif untuk cost).
- **Kuota & kategori**: tiap periode, admin mengisi kuota penerima + jumlah cadangan per dusun (usulan awal kuota Dusun I=3, II=3, III=4, IV=4 dan 2 cadangan; semua bisa diubah). Di tiap dusun, peringkat 1..kuota = *Sangat Layak* (penerima), berikutnya sebanyak cadangan = *Layak* (cadangan), sisanya *Tidak Layak*. Jika nilai V sama persis, urutan ditentukan abjad nama. Perubahan kuota otomatis menghitung ulang hasil periode tersebut.
- **Real-time**: setiap perubahan kriteria/bobot/warga/periode memicu hitung ulang periode aktif; dashboard juga selalu menghitung dari data terbaru.
- **Single admin**: kolom `Admin.singleton` bersifat unik sehingga DB menolak admin kedua; tidak ada halaman registrasi.
- **Keamanan**: Prisma (query terparameter), Zod di semua input, middleware + pengecekan sesi ulang di setiap Server Action, header keamanan (`next.config.ts`), NIK disamarkan di halaman publik. Gunakan Next.js ≥ 15.2.3 (sudah dipatok `^15.5.0`).
- Untuk produksi: set `AUTH_TRUST_HOST=true` bila di belakang reverse proxy, pakai HTTPS, dan ganti password admin default.
