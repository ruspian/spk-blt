"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { gagal, type ActionResult } from "@/lib/action-result";
import { teks, teksOpsional } from "@/lib/form";
import { wajibAdmin } from "@/lib/guard";
import { jalankanHapus } from "@/lib/hapus";
import { prisma } from "@/lib/prisma";
import { hitungUlangDanSimpan } from "@/lib/services/spk";
import { idOnlySchema, kuotaSchema, periodeSchema } from "@/lib/validation";
import { WpError } from "@/lib/wp";
import type { HasilAksi } from "@/types/aksi";
import type { HasilHapus } from "@/types/hapus";
import { KuotaInput } from "@/types/action.priode";

function segarkanHalamanPeriode(): void {
  revalidatePath("/admin", "layout");
  revalidatePath("/cek-penerima");
}

export async function simpanPeriode(
  _sebelumnya: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await wajibAdmin();

  const galat: Record<string, string[]> = {};

  const parsed = periodeSchema.safeParse({
    id: teksOpsional(formData, "id"),
    nama: teks(formData, "nama"),
    tahun: teks(formData, "tahun"),
    tanggalAcuan: teks(formData, "tanggalAcuan"),
    usiaMinimal: teks(formData, "usiaMinimal"),
  });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const kunci = issue.path.join(".") || "_form";
      (galat[kunci] ??= []).push(issue.message);
    }
  }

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
    } else {
      if (!hasilKuota.success)
        galat[kunciKuota] = hasilKuota.error.issues.map((i) => i.message);
      if (!hasilCadangan.success) {
        galat[kunciCadangan] = hasilCadangan.error.issues.map((i) => i.message);
      }
    }
  }

  if (!parsed.success || Object.keys(galat).length > 0) {
    return gagal(
      "Data yang dimasukkan belum valid. Periksa kembali isian Anda.",
      galat,
    );
  }

  const { id, nama, tahun, tanggalAcuan, usiaMinimal } = parsed.data;

  let periodeId: string;
  try {
    periodeId = await prisma.$transaction(async (tx) => {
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
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return gagal("Periode tidak ditemukan (mungkin sudah dihapus).");
    }
    console.error(error);
    return gagal("Terjadi kesalahan pada server. Coba lagi.");
  }

  // Datanya sudah tersimpan: kegagalan di sini tidak boleh tampak seperti gagal simpan
  let terhitung = true;
  try {
    await hitungUlangDanSimpan(periodeId);
  } catch (error) {
    console.error(error);
    terhitung = false;
  }
  segarkanHalamanPeriode();
  redirect(terhitung ? "/admin/periode" : "/admin/periode?hitung=gagal");
}

/** Pesan WpError aman dan berguna bagi admin; galat lain hanya masuk log */
function penyebab(error: unknown): string {
  console.error(error);
  return error instanceof WpError
    ? error.message
    : "Ada gangguan pada server atau database. Coba lagi sebentar lagi.";
}

const ID_TIDAK_DIKENALI: HasilAksi = {
  ok: false,
  error: "Data tidak dikenali. Muat ulang halaman.",
};

export async function aktifkanPeriode(formData: FormData): Promise<HasilAksi> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) return ID_TIDAK_DIKENALI;
  const { id } = parsed.data;

  try {
    await prisma.$transaction([
      prisma.periode.updateMany({
        where: { aktif: true },
        data: { aktif: false },
      }),
      prisma.periode.update({ where: { id }, data: { aktif: true } }),
    ]);
  } catch (error) {
    return { ok: false, error: `Periode belum diaktifkan. ${penyebab(error)}` };
  }

  try {
    await hitungUlangDanSimpan(id);
  } catch (error) {
    segarkanHalamanPeriode(); // periodenya sudah berganti
    return {
      ok: false,
      error: `Periode sudah diaktifkan, tetapi peringkatnya belum dihitung ulang. Tekan Hitung ulang. ${penyebab(error)}`,
    };
  }
  segarkanHalamanPeriode();
  return { ok: true };
}

export async function publikasikanPeriode(
  formData: FormData,
): Promise<HasilAksi> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) return ID_TIDAK_DIKENALI;
  const { id } = parsed.data;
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
      error: `Periode belum ${tampilkan ? "dipublikasikan" : "disembunyikan"}. ${penyebab(error)}`,
    };
  }
  segarkanHalamanPeriode();
  return { ok: true };
}

export async function hitungUlangPeriode(
  formData: FormData,
): Promise<HasilAksi> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) return ID_TIDAK_DIKENALI;

  try {
    await hitungUlangDanSimpan(parsed.data.id);
  } catch (error) {
    return {
      ok: false,
      error: `Peringkat belum berhasil dihitung ulang. ${penyebab(error)}`,
    };
  }
  segarkanHalamanPeriode();
  return { ok: true };
}

export async function hapusPeriode(formData: FormData): Promise<HasilHapus> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) {
    return { ok: false, error: "Data tidak dikenali. Muat ulang halaman." };
  }

  return jalankanHapus({
    namaData: "Periode",
    hapus: () => prisma.periode.delete({ where: { id: parsed.data.id } }),
    segarkan: segarkanHalamanPeriode,
  });
}
