"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { dariZod, gagal, type ActionResult } from "@/lib/action-result";
import { teks, teksOpsional } from "@/lib/form";
import { wajibAdmin } from "@/lib/guard";
import { jalankanHapus } from "@/lib/hapus";
import { prisma } from "@/lib/prisma";
import {
  segarkanPerhitungan,
  segarkanSesudahSimpan,
} from "@/lib/services/segarkan";
import { idOnlySchema, kriteriaSchema } from "@/lib/validation";
import type { HasilHapus } from "@/types/hapus";

export async function simpanKriteria(
  _sebelumnya: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await wajibAdmin();

  const parsed = kriteriaSchema.safeParse({
    id: teksOpsional(formData, "id"),
    kode: teks(formData, "kode"),
    nama: teks(formData, "nama"),
    sifat: teks(formData, "sifat"),
    bobot: teks(formData, "bobot"),
  });
  if (!parsed.success) return dariZod(parsed.error);

  const { id, kode, nama, sifat, bobot } = parsed.data;

  try {
    if (id) {
      await prisma.kriteria.update({
        where: { id },
        data: { kode, nama, sifat, bobot },
      });
    } else {
      const urutanTertinggi = await prisma.kriteria.aggregate({
        _max: { urutan: true },
      });
      await prisma.kriteria.create({
        data: {
          kode,
          nama,
          sifat,
          bobot,
          urutan: (urutanTertinggi._max.urutan ?? 0) + 1,
        },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return gagal("Kode kriteria sudah dipakai.", {
          kode: ["Kode sudah dipakai kriteria lain"],
        });
      }
      if (error.code === "P2025") {
        return gagal("Kriteria tidak ditemukan (mungkin sudah dihapus).");
      }
    }
    console.error(error);
    return gagal("Terjadi kesalahan pada server. Coba lagi.");
  }

  redirect(
    (await segarkanSesudahSimpan())
      ? "/admin/kriteria"
      : "/admin/kriteria?hitung=gagal",
  );
}

export async function hapusKriteria(formData: FormData): Promise<HasilHapus> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) {
    return { ok: false, error: "Data tidak dikenali. Muat ulang halaman." };
  }

  return jalankanHapus({
    namaData: "Kriteria",
    hapus: () => prisma.kriteria.delete({ where: { id: parsed.data.id } }),
    segarkan: segarkanPerhitungan,
  });
}
