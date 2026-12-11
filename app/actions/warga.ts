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
import {
  segarkanPerhitungan,
  segarkanSesudahSimpan,
} from "@/lib/services/segarkan";
import {
  nilaiKriteriaSchema,
  wargaSchema,
  type WargaInput,
} from "@/lib/validation";
import type { NilaiInput } from "@/types/action.warga";
import type { HasilHapus } from "@/types/hapus";

// Membaca isian nilai tiap kriteria (field `nilai_<idKriteria>`).
// Isian yang tidak valid dicatat ke `galat`.
async function bacaNilaiKriteria(
  formData: FormData,
  galat: FieldErrorsDraft,
): Promise<NilaiInput[]> {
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
      galat[kunci] = daftarPesanZod(hasil.error);
    }
  }

  return daftarNilai;
}

// Membuat warga baru, atau memperbarui warga beserta nilainya.
// Saat memperbarui, hanya nilai yang berubah yang ditulis ulang.
async function simpanDataWarga(
  data: WargaInput,
  daftarNilai: NilaiInput[],
): Promise<void> {
  const { id, nik, nama, dusunId, tanggalLahir } = data;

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
}

function galatSimpanWarga(error: unknown): ActionResult {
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

export async function simpanWarga(
  _sebelumnya: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  await wajibAdmin();

  const galat: FieldErrorsDraft = {};

  const parsed = wargaSchema.safeParse({
    id: teksOpsional(formData, "id"),
    nik: teks(formData, "nik"),
    nama: teks(formData, "nama"),
    dusunId: teks(formData, "dusunId"),
    tanggalLahir: teks(formData, "tanggalLahir"),
  });
  if (!parsed.success) tambahGalatZod(galat, parsed.error);

  const daftarNilai = await bacaNilaiKriteria(formData, galat);

  if (parsed.success && parsed.data.tanggalLahir.getTime() > Date.now()) {
    galat["tanggalLahir"] = ["Tanggal lahir tidak boleh di masa depan"];
  }

  if (!parsed.success || Object.keys(galat).length > 0) {
    return gagalValidasi(galat);
  }

  try {
    await simpanDataWarga(parsed.data, daftarNilai);
  } catch (error) {
    return galatSimpanWarga(error);
  }

  redirect(
    (await segarkanSesudahSimpan())
      ? "/admin/warga"
      : "/admin/warga?hitung=gagal",
  );
}

export async function hapusWarga(formData: FormData): Promise<HasilHapus> {
  await wajibAdmin();

  const id = bacaId(formData);
  if (id === null) return { ok: false, error: PESAN_ID_TIDAK_DIKENALI };

  return jalankanHapus({
    namaData: "Data warga",
    hapus: () => prisma.warga.delete({ where: { id } }),
    segarkan: segarkanPerhitungan,
  });
}
