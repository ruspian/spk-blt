/**
 * Jadwal animasi Mesin Stempel (milidetik). Satu sumber waktu dipakai dua kali:
 * linimasa Anime.js untuk gerak, dan panel teks untuk membaca posisi saat ini.
 * Dengan begitu lampu, cap, dan tulisan selalu sinkron, termasuk saat melompat.
 */
import {
  ILUSTRASI,
  type BerkasContoh,
} from "@/components/landing/data-ilustrasi";

/** Dipilih agar keempat kemungkinan hasil terlihat */
const URUTAN_BERKAS = ["C", "J", "B", "D"] as const;

export const BERKAS_DIPROSES: ReadonlyArray<BerkasContoh> =
  URUTAN_BERKAS.flatMap((huruf) =>
    ILUSTRASI.berkas.filter((b) => b.huruf === huruf),
  );

export const NAMA_TAHAP = [
  "Masuk",
  "Saring",
  "Nilai",
  "Cap",
  "Hasil",
] as const;

export const TAHAP_NILAI = 2;
export const TAHAP_CAP = 3;

export const DURASI = {
  geserMasuk: 760,
  masuk: 950,
  saring: 850,
  tundaLampu: 220,
  antarLampu: 400,
  bacaSkor: 900,
  tanpaNilai: 600,
  bacaPeringkat: 520,
  angkat: 170,
  tekan: 330,
  tahan: 210,
  naik: 430,
  bacaCap: 700,
  geserHasil: 760,
  hasil: 1050,
} as const;

export interface JadwalBerkas {
  readonly berkas: BerkasContoh;
  /** Waktu mulai tiap tahap, urutannya sama dengan NAMA_TAHAP */
  readonly mulaiTahap: readonly [number, number, number, number, number];
  readonly waktuSaring: number;
  /** Kosong untuk berkas yang disisihkan */
  readonly waktuLampu: ReadonlyArray<number>;
  readonly waktuSkor: number | null;
  /** Saat bantalan stempel menyentuh kertas */
  readonly waktuCap: number;
  readonly selesai: number;
}

function susunJadwal(): ReadonlyArray<JadwalBerkas> {
  let waktu = 0;
  return BERKAS_DIPROSES.map((berkas): JadwalBerkas => {
    const masuk = waktu;
    const saring = masuk + DURASI.masuk;
    const nilai = saring + DURASI.saring;
    const jumlahLampu = berkas.hasil ? ILUSTRASI.kriteria.length : 0;
    const waktuLampu = Array.from(
      { length: jumlahLampu },
      (_, i) => nilai + i * DURASI.antarLampu,
    );
    const akhirLampu = nilai + jumlahLampu * DURASI.antarLampu;
    const cap =
      akhirLampu + (berkas.hasil ? DURASI.bacaSkor : DURASI.tanpaNilai);
    const waktuCap =
      cap + DURASI.bacaPeringkat + DURASI.angkat + DURASI.tekan;
    const hasil = waktuCap + DURASI.tahan + DURASI.naik + DURASI.bacaCap;
    waktu = hasil + DURASI.hasil;

    return {
      berkas,
      mulaiTahap: [masuk, saring, nilai, cap, hasil],
      waktuSaring: saring + DURASI.tundaLampu,
      waktuLampu,
      waktuSkor: berkas.hasil ? akhirLampu : null,
      waktuCap,
      selesai: waktu,
    };
  });
}

export const JADWAL = susunJadwal();
export const DURASI_TOTAL = JADWAL[JADWAL.length - 1]?.selesai ?? 0;

export interface PosisiLinimasa {
  readonly indeksBerkas: number;
  readonly tahap: number;
  readonly saringSelesai: boolean;
  readonly lampuNyala: number;
  readonly skorTampil: boolean;
  readonly sudahDicap: boolean;
}

export function bacaPosisi(waktu: number): PosisiLinimasa {
  let indeksBerkas = 0;
  JADWAL.forEach((j, i) => {
    if (waktu >= j.mulaiTahap[0]) indeksBerkas = i;
  });
  const jadwal = JADWAL[indeksBerkas];
  if (!jadwal) {
    return {
      indeksBerkas: 0,
      tahap: 0,
      saringSelesai: false,
      lampuNyala: 0,
      skorTampil: false,
      sudahDicap: false,
    };
  }
  let tahap = 0;
  jadwal.mulaiTahap.forEach((mulai, i) => {
    if (waktu >= mulai) tahap = i;
  });
  return {
    indeksBerkas,
    tahap,
    saringSelesai: waktu >= jadwal.waktuSaring,
    lampuNyala: jadwal.waktuLampu.filter((t) => waktu >= t + 120).length,
    skorTampil: jadwal.waktuSkor !== null && waktu >= jadwal.waktuSkor,
    sudahDicap: waktu >= jadwal.waktuCap,
  };
}

export function posisiSama(a: PosisiLinimasa, b: PosisiLinimasa): boolean {
  return (
    a.indeksBerkas === b.indeksBerkas &&
    a.tahap === b.tahap &&
    a.saringSelesai === b.saringSelesai &&
    a.lampuNyala === b.lampuNyala &&
    a.skorTampil === b.skorTampil &&
    a.sudahDicap === b.sudahDicap
  );
}

/** Titik akhir sebuah tahap: tampilan tahap itu dalam keadaan sudah selesai */
export function waktuAkhirTahap(indeksBerkas: number, tahap: number): number {
  const jadwal = JADWAL[indeksBerkas];
  if (!jadwal) return 0;
  return (jadwal.mulaiTahap[tahap + 1] ?? jadwal.selesai) - 1;
}

// Tata letak di meja, satuan --u (lebar meja = 100)
export interface PosisiKertas {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly s: number;
}

export function posisiTumpukan(urutan: number): PosisiKertas {
  return {
    x: 3 + urutan * 0.7,
    y: 25 - urutan * 0.9,
    z: (BERKAS_DIPROSES.length - 1 - urutan) * 1.3 + 0.5,
    s: 1,
  };
}

export const POSISI_STEMPEL: PosisiKertas = { x: 36, y: 25, z: 1.2, s: 1 };

export function posisiRak(urutan: number): PosisiKertas {
  return {
    x: 69.5 + (urutan % 2) * 15,
    y: 23.5 + Math.floor(urutan / 2) * 13.5,
    z: 0.6,
    s: 0.48,
  };
}

// Cukup tinggi agar seluruh kertas di landasan tetap terlihat saat stempel diam
export const KEPALA_ATAS = 20;
export const KEPALA_ANGKAT = 22.5;
export const KEPALA_BAWAH = 1.6;
