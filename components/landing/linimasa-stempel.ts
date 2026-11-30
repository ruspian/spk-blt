/**
 * Seluruh gerak Mesin Stempel, dengan Anime.js. Hanya variabel CSS yang
 * dianimasikan; bentuk transform 3D tetap diatur CSS sehingga ukurannya
 * mengikuti lebar layar. Setiap tween memakai nilai awal dan akhir yang
 * eksplisit agar aman saat linimasa dilompati maju atau mundur.
 */
import { createTimeline, type Timeline } from "animejs/timeline";
import {
  DURASI,
  DURASI_TOTAL,
  JADWAL,
  KEPALA_ANGKAT,
  KEPALA_ATAS,
  KEPALA_BAWAH,
  POSISI_STEMPEL,
  posisiRak,
  posisiTumpukan,
  type PosisiKertas,
} from "@/components/landing/jadwal-stempel";

function ambil(akar: Element, pilihan: string): HTMLElement {
  const elemen = akar.querySelector<HTMLElement>(pilihan);
  if (!elemen) throw new Error(`Elemen adegan tidak ditemukan: ${pilihan}`);
  return elemen;
}

function pindah(asal: PosisiKertas, tujuan: PosisiKertas) {
  return {
    "--x": [asal.x, tujuan.x],
    "--y": [asal.y, tujuan.y],
    "--z": [asal.z, tujuan.z],
    "--s": [asal.s, tujuan.s],
  };
}

export function buatLinimasa(
  akar: Element,
  panggilan: { onUpdate: (waktu: number) => void; onComplete: () => void },
): Timeline {
  const kepala = ambil(akar, "[data-kepala]");
  const meja = ambil(akar, "[data-meja]");
  const sabuk = ambil(akar, "[data-sabuk]");
  const lampu = Array.from(akar.querySelectorAll<HTMLElement>("[data-lampu]"));
  const [lampuSaring, ...lampuKriteria] = lampu;

  const garis = createTimeline({
    autoplay: false,
    onUpdate: (linimasa) => panggilan.onUpdate(linimasa.currentTime),
    onComplete: () => panggilan.onComplete(),
  });

  let geserSabuk = 0;
  const jalankanSabuk = (mulai: number, lama: number): void => {
    garis.add(
      sabuk,
      {
        "--geser": [geserSabuk, geserSabuk + 24],
        duration: lama,
        ease: "inOut(2)",
      },
      mulai,
    );
    geserSabuk += 24;
  };

  JADWAL.forEach((jadwal, urutan) => {
    const { huruf, hasil } = jadwal.berkas;
    const kertas = ambil(akar, `[data-kertas="${huruf}"]`);
    const cap = ambil(akar, `[data-cap="${huruf}"]`);
    const [masuk, , , tahapCap, tahapHasil] = jadwal.mulaiTahap;

    // Lampu dari berkas sebelumnya dipadamkan saat berkas baru masuk
    const sebelumnya = JADWAL[urutan - 1];
    if (sebelumnya) {
      const menyala = [
        ...(lampuSaring ? [lampuSaring] : []),
        ...lampuKriteria.slice(0, sebelumnya.waktuLampu.length),
      ];
      garis.add(
        menyala,
        { "--nyala": [1, 0], duration: 200, ease: "linear" },
        masuk,
      );
    }

    // 1. Masuk: ban berjalan membawa berkas ke bawah stempel
    jalankanSabuk(masuk, DURASI.geserMasuk);
    garis.add(
      kertas,
      {
        ...pindah(posisiTumpukan(urutan), POSISI_STEMPEL),
        duration: DURASI.geserMasuk,
        ease: "inOut(3)",
      },
      masuk,
    );

    // 2. Saring (lampu merah jika gagal), lalu 3. lampu kriteria berurutan
    if (lampuSaring) {
      garis.add(
        lampuSaring,
        { "--nyala": [0, 1], duration: 240, ease: "out(2)" },
        jadwal.waktuSaring,
      );
      if (!hasil) {
        garis.add(
          lampuSaring,
          { "--gagal": [0, 1], duration: 240, ease: "out(2)" },
          jadwal.waktuSaring,
        );
      }
    }
    jadwal.waktuLampu.forEach((waktu, i) => {
      const satu = lampuKriteria[i];
      if (satu) {
        garis.add(
          satu,
          { "--nyala": [0, 1], duration: 240, ease: "out(2)" },
          waktu,
        );
      }
    });

    // 4. Cap: ancang-ancang, tekan, tahan, angkat
    const angkat = tahapCap + DURASI.bacaPeringkat;
    garis.add(
      kepala,
      {
        "--z": [KEPALA_ATAS, KEPALA_ANGKAT],
        duration: DURASI.angkat,
        ease: "out(2)",
      },
      angkat,
    );
    garis.add(
      kepala,
      {
        "--z": [KEPALA_ANGKAT, KEPALA_BAWAH],
        duration: DURASI.tekan,
        ease: "in(3)",
      },
      angkat + DURASI.angkat,
    );
    garis.add(
      cap,
      { "--tampak": [0, hasil ? 1 : 0.95], duration: 1 },
      jadwal.waktuCap,
    );
    // Getaran pendek tanpa pantulan berlebihan
    garis.add(
      meja,
      { "--getar": [0, 1.1], duration: 70, ease: "out(2)" },
      jadwal.waktuCap,
    );
    garis.add(
      meja,
      { "--getar": [1.1, 0], duration: 190, ease: "out(3)" },
      jadwal.waktuCap + 70,
    );
    garis.add(
      kepala,
      {
        "--z": [KEPALA_BAWAH, KEPALA_ATAS],
        duration: DURASI.naik,
        ease: "inOut(2)",
      },
      jadwal.waktuCap + DURASI.tahan,
    );

    // 5. Hasil: berkas bercap bergeser ke rak
    jalankanSabuk(tahapHasil, DURASI.geserHasil);
    garis.add(
      kertas,
      {
        ...pindah(POSISI_STEMPEL, posisiRak(urutan)),
        duration: DURASI.geserHasil,
        ease: "inOut(3)",
      },
      tahapHasil,
    );
  });

  // Pewaktu kosong di ujung agar durasi linimasa sama persis dengan jadwal
  garis.add({ duration: 1 }, DURASI_TOTAL - 1);

  return garis;
}
