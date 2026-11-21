import { prisma } from "@/lib/prisma";
import {
  BarisPublik,
  DataPublik,
  FilterPublik,
  HasilPublik,
  InfoBeranda,
  KelompokDusunPublik,
  KriteriaPublik,
  PeriodePublik,
} from "@/types/publik";
import { samarkanNik } from "../samarkan-nik";

export const BATAS_BARIS_RINGKAS = 50;

export async function ambilFilterPublik(
  periodeId: string | undefined,
): Promise<FilterPublik> {
  const [periodeDb, dusunDb] = await Promise.all([
    prisma.periode.findMany({
      where: { dipublikasikan: true },
      orderBy: [{ tahun: "desc" }, { createdAt: "desc" }],
    }),
    prisma.dusun.findMany({ orderBy: { urutan: "asc" } }),
  ]);

  const daftarPeriode: PeriodePublik[] = periodeDb.map((p) => ({
    id: p.id,
    nama: p.nama,
    tahun: p.tahun,
    usiaMinimal: p.usiaMinimal,
    dihitungPada: p.dihitungPada,
  }));

  const periodeTerpilih =
    daftarPeriode.find((p) => p.id === periodeId) ?? daftarPeriode[0] ?? null;

  return {
    daftarPeriode,
    periodeTerpilih,
    daftarDusun: dusunDb.map((d) => ({ id: d.id, nama: d.nama })),
  };
}

export async function ambilHasilPublik(
  periodeId: string,
  dusunId: string | undefined,
  daftarDusun: ReadonlyArray<{ readonly id: string; readonly nama: string }>,
  semua: boolean,
): Promise<HasilPublik> {
  const dusunTampil = daftarDusun.filter(
    (d) => dusunId === undefined || d.id === dusunId,
  );

  const [snapshot, kuota, hasil] = await Promise.all([
    prisma.snapshotKriteria.findMany({
      where: { periodeId },
      orderBy: { urutan: "asc" },
    }),
    prisma.kuotaDusun.findMany({ where: { periodeId } }),
    prisma.hasilPerhitungan.findMany({
      where: { periodeId, ...(dusunId !== undefined ? { dusunId } : {}) },
      select: {
        id: true,
        wargaId: true,
        dusunId: true,
        peringkatDusun: true,
        vektorV: true,
        status: true,
      },
      orderBy: [{ dusunId: "asc" }, { peringkatDusun: "asc" }],
    }),
  ]);

  const kriteria: KriteriaPublik[] = snapshot.map((s) => ({
    kode: s.kode,
    nama: s.nama,
    sifat: s.sifat,
    bobotNormal: s.bobotNormal,
  }));

  const dipilih = dusunTampil.map((d) => {
    const semuaBaris = hasil.filter((h) => h.dusunId === d.id);
    const kuotaDusun = kuota.find((k) => k.dusunId === d.id);
    const wajibTampil = (kuotaDusun?.kuota ?? 0) + (kuotaDusun?.cadangan ?? 0);
    const batas = Math.max(BATAS_BARIS_RINGKAS, wajibTampil);
    return {
      dusun: d,
      kuotaDusun,
      total: semuaBaris.length,
      tampil: semua ? semuaBaris : semuaBaris.slice(0, batas),
    };
  });

  const idWarga = dipilih.flatMap((g) => g.tampil.map((h) => h.wargaId));
  const wargaDb: ReadonlyArray<{ id: string; nik: string; nama: string }> =
    idWarga.length === 0
      ? []
      : await prisma.warga.findMany({
          where: { id: { in: idWarga } },
          select: { id: true, nik: true, nama: true },
        });
  const wargaPerId = new Map(wargaDb.map((w) => [w.id, w]));

  const kelompok: KelompokDusunPublik[] = dipilih.map((g) => ({
    dusunId: g.dusun.id,
    dusunNama: g.dusun.nama,
    kuota: g.kuotaDusun?.kuota ?? 0,
    kuotaCadangan: g.kuotaDusun?.cadangan ?? 0,
    totalBaris: g.total,
    baris: g.tampil.flatMap((h): BarisPublik[] => {
      const w = wargaPerId.get(h.wargaId);
      if (!w) return [];
      return [
        {
          id: h.id,
          nikTersamar: samarkanNik(w.nik),
          nama: w.nama,
          dusunId: h.dusunId,
          peringkatDusun: h.peringkatDusun,
          vektorV: h.vektorV,
          status: h.status,
        },
      ];
    }),
  }));

  return { kriteria, kelompok };
}

export async function ambilDataPublik(
  periodeId: string | undefined,
  dusunId: string | undefined,
  semua = false,
): Promise<DataPublik> {
  const filter = await ambilFilterPublik(periodeId);
  if (!filter.periodeTerpilih) return { ...filter, kriteria: [], kelompok: [] };
  const hasil = await ambilHasilPublik(
    filter.periodeTerpilih.id,
    dusunId,
    filter.daftarDusun,
    semua,
  );
  return { ...filter, ...hasil };
}

export async function ambilInfoBeranda(): Promise<InfoBeranda | null> {
  try {
    const periode = await prisma.periode.findFirst({
      where: { dipublikasikan: true },
      orderBy: [{ tahun: "desc" }, { createdAt: "desc" }],
      include: { kuota: true },
    });
    if (!periode) return null;
    return {
      nama: periode.nama,
      tahun: periode.tahun,
      dihitungPada: periode.dihitungPada,
      jumlahDusun: periode.kuota.length,
      totalKuota: periode.kuota.reduce((jumlah, k) => jumlah + k.kuota, 0),
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
