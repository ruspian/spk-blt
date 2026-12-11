"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import {
  daftarPesanZod,
  gagal,
  gagalValidasi,
  tambahGalatZod,
  type ActionResult,
  type FieldErrorsDraft,
} from "@/lib/action-result";
import {
  bacaId,
  PESAN_ID_TIDAK_DIKENALI,
  teks,
  teksOpsional,
} from "@/lib/form";
import { wajibAdmin } from "@/lib/guard";
import { jalankanHapus } from "@/lib/hapus";
import { prisma } from "@/lib/prisma";
import { segarkanHalaman } from "@/lib/services/segarkan";
import { hitungUlangDanSimpan } from "@/lib/services/spk";
import {
  kuotaSchema,
  periodeSchema,
  type PeriodeInput,
} from "@/lib/validation";
import { WpError } from "@/lib/wp";
import type { KuotaInput } from "@/types/action.periode";
import type { HasilAksi } from "@/types/aksi";
import type { HasilHapus } from "@/types/hapus";

const ID_TIDAK_DIKENALI: HasilAksi = {
  ok: false,
  error: PESAN_ID_TIDAK_DIKENALI,
};

// Mencatat error ke log server, lalu mengembalikan pesan yang aman ditampilkan.
function catatDanJelaskanGalat(error: unknown): string {
  console.error(error);
  return error instanceof WpError
    ? error.message
    : "Ada gangguan pada server atau database. Coba lagi sebentar lagi.";
}

// Membaca kuota & cadangan tiap dusun (field `kuota_<id>` dan `cadangan_<id>`).
// Isian yang tidak valid dicatat ke `galat`.
async function bacaKuotaPerDusun(
  formData: FormData,
  galat: FieldErrorsDraft,
): Promise<KuotaInput[]> {
  const daftarDusun = await prisma.dusun.findMany({ select: { id: true } });
  const daftarKuota: KuotaInput[] = [];

  for (const d of daftarDusun) {
    const kunciKuota = `kuota_${d.id}`;
    const kunciCadangan = `cadangan_${d.id}`;
    const hasilKuota = kuotaSchema.safeParse(teks(formData, kunciKuota));
    const hasilCadangan = kuotaSchema.safeParse(teks(formData, kunciCadangan));

    if (hasilKuota.success && hasilCadangan.success) {
      daftarKuota.push({
        dusunId: d.id,
        kuota: hasilKuota.data,
        cadangan: hasilCadangan.data,
      });
      continue;
    }
    if (!hasilKuota.success) {
      galat[kunciKuota] = daftarPesanZod(hasilKuota.error);
    }
    if (!hasilCadangan.success) {
      galat[kunciCadangan] = daftarPesanZod(hasilCadangan.error);
    }
  }

  return daftarKuota;
}

// Membuat atau memperbarui periode beserta kuota tiap dusun dalam satu
// transaksi. Mengembalikan id periode.
async function simpanPeriodeDanKuota(
  data: PeriodeInput,
  daftarKuota: ReadonlyArray<KuotaInput>,
): Promise<string> {
  const { id, nama, tahun, tanggalAcuan, usiaMinimal } = data;

  return prisma.$transaction(async (tx) => {
    let idPeriode: string;
    if (id) {
      const diubah = await tx.periode.update({
        where: { id },
        data: { nama, tahun, tanggalAcuan, usiaMinimal },
      });
      idPeriode = diubah.id;
    } else {
      const adaAktif = await tx.periode.count({ where: { aktif: true } });
      const baru = await tx.periode.create({
        data: {
          nama,
          tahun,
          tanggalAcuan,
          usiaMinimal,
          aktif: adaAktif === 0,
        },
      });
      idPeriode = baru.id;
    }

    for (const k of daftarKuota) {
      await tx.kuotaDusun.upsert({
        where: {
          periodeId_dusunId: { periodeId: idPeriode, dusunId: k.dusunId },
        },
        update: { kuota: k.kuota, cadangan: k.cadangan },
        create: {
          periodeId: idPeriode,
          dusunId: k.dusunId,
          kuota: k.kuota,
          cadangan: k.cadangan,
        },
      });
    }
    return idPeriode;
  });
}

// Menghitung ulang dan menyimpan peringkat; true bila berhasil.
async function hitungUlangTanpaMelempar(periodeId: string): Promise<boolean> {
  try {
    await hitungUlangDanSimpan(periodeId);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

export async function simpanPeriode(
  _sebelumnya: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await wajibAdmin();

  const galat: FieldErrorsDraft = {};

  const parsed = periodeSchema.safeParse({
    id: teksOpsional(formData, "id"),
    nama: teks(formData, "nama"),
    tahun: teks(formData, "tahun"),
    tanggalAcuan: teks(formData, "tanggalAcuan"),
    usiaMinimal: teks(formData, "usiaMinimal"),
  });
  if (!parsed.success) tambahGalatZod(galat, parsed.error);

  const daftarKuota = await bacaKuotaPerDusun(formData, galat);

  if (!parsed.success || Object.keys(galat).length > 0) {
    return gagalValidasi(galat);
  }

  let periodeId: string;
  try {
    periodeId = await simpanPeriodeDanKuota(parsed.data, daftarKuota);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return gagal("Periode tidak ditemukan.");
    }
    console.error(error);
    return gagal("Terjadi kesalahan pada server. Coba lagi.");
  }

  const terhitung = await hitungUlangTanpaMelempar(periodeId);
  segarkanHalaman();
  redirect(terhitung ? "/admin/periode" : "/admin/periode?hitung=gagal");
}

export async function aktifkanPeriode(formData: FormData): Promise<HasilAksi> {
  await wajibAdmin();

  const id = bacaId(formData);
  if (id === null) return ID_TIDAK_DIKENALI;

  try {
    await prisma.$transaction([
      prisma.periode.updateMany({
        where: { aktif: true },
        data: { aktif: false },
      }),
      prisma.periode.update({ where: { id }, data: { aktif: true } }),
    ]);
  } catch (error) {
    return {
      ok: false,
      error: `Periode belum diaktifkan. ${catatDanJelaskanGalat(error)}`,
    };
  }

  try {
    await hitungUlangDanSimpan(id);
  } catch (error) {
    segarkanHalaman();
    return {
      ok: false,
      error: `Periode sudah diaktifkan, tetapi peringkatnya belum dihitung ulang. Tekan Hitung ulang. ${catatDanJelaskanGalat(error)}`,
    };
  }
  segarkanHalaman();
  return { ok: true };
}

export async function publikasikanPeriode(
  formData: FormData,
): Promise<HasilAksi> {
  await wajibAdmin();

  const id = bacaId(formData);
  if (id === null) return ID_TIDAK_DIKENALI;
  const tampilkan = teks(formData, "tampilkan") === "1";

  try {
    if (tampilkan) {
      await hitungUlangDanSimpan(id);
    }
    await prisma.periode.update({
      where: { id },
      data: { dipublikasikan: tampilkan },
    });
  } catch (error) {
    return {
      ok: false,
      error: `Periode belum ${tampilkan ? "dipublikasikan" : "disembunyikan"}. ${catatDanJelaskanGalat(error)}`,
    };
  }
  segarkanHalaman();
  return { ok: true };
}

export async function hitungUlangPeriode(
  formData: FormData,
): Promise<HasilAksi> {
  await wajibAdmin();

  const id = bacaId(formData);
  if (id === null) return ID_TIDAK_DIKENALI;

  try {
    await hitungUlangDanSimpan(id);
  } catch (error) {
    return {
      ok: false,
      error: `Peringkat gagal dihitung ulang. ${catatDanJelaskanGalat(error)}`,
    };
  }
  segarkanHalaman();
  return { ok: true };
}

export async function hapusPeriode(formData: FormData): Promise<HasilHapus> {
  await wajibAdmin();

  const id = bacaId(formData);
  if (id === null) return ID_TIDAK_DIKENALI;

  return jalankanHapus({
    namaData: "Periode",
    hapus: () => prisma.periode.delete({ where: { id } }),
    segarkan: segarkanHalaman,
  });
}
