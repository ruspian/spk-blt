# SPK Kelayakan Penerima BLT Desa Banuroja — Metode Weighted Product

Next.js 15 (App Router) · TypeScript strict (tanpa `any`) · PostgreSQL + Prisma 6 · Auth.js v5 · Tailwind CSS 4 · Zod

## Struktur penting

```
prisma/schema.prisma        Skema Database
prisma/seed.ts              Data Awal admin tunggal, 4 dusun, 5 kriteria awal
lib/wp.ts                   Logika inti Weighted Product
lib/age.ts                  Hitung usia & parsing tanggal
lib/validation.ts           Skema validasi Zod untuk semua input
lib/services/spk.ts         Filter usia -> hitung WP -> peringkat per kuota dusun -> simpan hasil
lib/services/publik.ts      Data halaman publik
auth.config.ts / auth.ts    Auth.js
middleware.ts               Proteksi /admin/*
app/actions/*.ts            Server Actions kriteria, warga, periode, login/logout
app/admin/*                 Dashboard & manajemen
app/page.tsx                Halaman sambutan dengan tombol ke data bansos
app/cek-penerima            Halaman publik cek penerima
app/**/loading.tsx          Skeleton tiap halaman
components/admin-shell.tsx  Sidebar admin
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

- Beranda: http://localhost:3000/
- Data penerima: http://localhost:3000/cek-penerima
- Login admin: http://localhost:3000/login

### 5. Alur pemakaian

1. **Periode & Kuota** → buat periode. Periode pertama otomatis aktif.
2. **Kriteria** → ubah/tambah kriteria & bobot kapan saja, bobot dinormalisasi ulang otomatis.
3. **Data Warga** → input NIK, dusun, tanggal lahir, dan nilai tiap kriteria.
4. **Dashboard** → lihat bobot ternormalisasi, Vektor S/V, peringkat per dusun, dan warga yang tereliminasi.
5. **Periode** → klik **Publikasikan** agar hasil tampil di `/cek-penerima`.
6. **Cetak PDF** → tombol _Laporan PDF_ membuka laporan lengkap hasil perangkingan, cetak atau simpan laporan.

## Pemeriksaan kualitas

```bash
npm run typecheck    # tsc strict
npm run lint         # ESLint: @typescript-eslint/no-explicit-any = error
```
