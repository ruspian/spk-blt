"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { gagal, type ActionResult } from "@/lib/action-result";
import { teks, teksOpsional } from "@/lib/form";
import { wajibAdmin } from "@/lib/guard";
import { jalankanHapus } from "@/lib/hapus";
import { prisma } from "@/lib/prisma";
import {
  segarkanPerhitungan,
  segarkanSesudahSimpan,
} from "@/lib/services/segarkan";
import {
  idOnlySchema,
  nilaiKriteriaSchema,
  wargaSchema,
} from "@/lib/validation";
import type { HasilHapus } from "@/types/hapus";
import { NilaiInput } from "@/types/action.warga";

export async function simpanWarga(
  _sebelumnya: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await wajibAdmin();

  const galat: Record<string, string[]> = {};

  const parsed = wargaSchema.safeParse({
    id: teksOpsional(formData, "id"),
    nik: teks(formData, "nik"),
    nama: teks(formData, "nama"),
    dusunId: teks(formData, "dusunId"),
    tanggalLahir: teks(formData, "tanggalLahir"),
  });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const kunci = issue.path.join(".") || "_form";
      (galat[kunci] ??= []).push(issue.message);
    }
  }

  const daftarKriteria = await prisma.kriteria.findMany({
    select: { id: true },
  });
  const daftarNilai: NilaiInput[] = [];
  for (const k of daftarKriteria) {
    const kunci = `nilai_${k.id}`;
    const hasil = nilaiKriteriaSchema.safeParse(teks(formData, kunci));
    if (hasil.success) {
      daftarNilai.push({ kriteriaId: k.id, nilai: hasil.data });
    } else {
      galat[kunci] = hasil.error.issues.map((i) => i.message);
    }
  }

  if (parsed.success && parsed.data.tanggalLahir.getTime() > Date.now()) {
    galat["tanggalLahir"] = ["Tanggal lahir tidak boleh di masa depan"];
  }

  if (!parsed.success || Object.keys(galat).length > 0) {
    return gagal(
      "Data yang dimasukkan belum valid. Periksa kembali isian Anda.",
      galat,
    );
  }

  const { id, nik, nama, dusunId, tanggalLahir } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      if (!id) {
        await tx.warga.create({
          data: {
            nik,
            nama,
            dusunId,
            tanggalLahir,
            nilai: { createMany: { data: daftarNilai } },
          },
        });
        return;
      }

      const warga = await tx.warga.update({
        where: { id },
        data: { nik, nama, dusunId, tanggalLahir },
        select: {
          id: true,
          nilai: { select: { kriteriaId: true, nilai: true } },
        },
      });
      const tersimpan = new Map(
        warga.nilai.map((n) => [n.kriteriaId, n.nilai] as const),
      );

      // Hanya nilai yang berubah yang ditulis ulang
      for (const n of daftarNilai) {
        if (tersimpan.get(n.kriteriaId) === n.nilai) continue;
        await tx.nilaiKriteria.upsert({
          where: {
            wargaId_kriteriaId: { wargaId: warga.id, kriteriaId: n.kriteriaId },
          },
          update: { nilai: n.nilai },
          create: {
            wargaId: warga.id,
            kriteriaId: n.kriteriaId,
            nilai: n.nilai,
          },
        });
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return gagal("NIK sudah terdaftar.", {
          nik: ["NIK sudah terdaftar pada warga lain"],
        });
      }
      if (error.code === "P2003") {
        return gagal("Dusun tidak valid.", {
          dusunId: ["Pilih dusun yang tersedia"],
        });
      }
      if (error.code === "P2025") {
        return gagal("Data warga tidak ditemukan.");
      }
    }
    console.error(error);
    return gagal("Terjadi kesalahan pada server. Coba lagi.");
  }

  redirect(
    (await segarkanSesudahSimpan())
      ? "/admin/warga"
      : "/admin/warga?hitung=gagal",
  );
}

export async function hapusWarga(formData: FormData): Promise<HasilHapus> {
  await wajibAdmin();

  const parsed = idOnlySchema.safeParse({ id: teks(formData, "id") });
  if (!parsed.success) {
    return { ok: false, error: "Data tidak dikenali. Muat ulang halaman." };
  }

  return jalankanHapus({
    namaData: "Data warga",
    hapus: () => prisma.warga.delete({ where: { id: parsed.data.id } }),
    segarkan: segarkanPerhitungan,
  });
}
