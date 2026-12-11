import { hitungUsia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import {
  hitungWeightedProduct,
  tentukanPeringkatDanStatus,
  WpError,
} from "@/lib/wp";
import type {
  BarisPeringkat,
  HasilPerhitunganPeriode,
  InfoPeriode,
  Kandidat,
  WargaTereliminasi,
} from "@/types/spk";
import type {
  ItemPeringkat,
  KuotaWp,
  NilaiPerKriteria,
  WpAlternatif,
  WpKriteria,
} from "@/types/wp";

interface DataWarga {
  readonly id: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly tanggalLahir: Date;
}

// Semua data mentah yang dibutuhkan untuk menghitung satu periode.
interface DataPeriode {
  readonly periode: InfoPeriode;
  readonly kriteria: ReadonlyArray<WpKriteria>;
  readonly warga: ReadonlyArray<DataWarga>;
  readonly nilaiPerWarga: ReadonlyMap<string, NilaiPerKriteria>;
  readonly namaDusunPerId: ReadonlyMap<string, string>;
  readonly kuotaPerDusun: ReadonlyMap<string, KuotaWp>;
}

interface HasilSaringan {
  readonly kandidat: ReadonlyArray<Kandidat>;
  readonly tereliminasi: ReadonlyArray<WargaTereliminasi>;
}

type HasilPeringkat = Pick<
  HasilPerhitunganPeriode,
  "kriteria" | "peringkat" | "totalS"
>;

function kelompokkanNilaiPerWarga(
  nilaiDb: ReadonlyArray<{
    readonly wargaId: string;
    readonly kriteriaId: string;
    readonly nilai: number;
  }>,
): ReadonlyMap<string, NilaiPerKriteria> {
  const hasil = new Map<string, Record<string, number>>();
  for (const n of nilaiDb) {
    const milik = hasil.get(n.wargaId) ?? {};
    milik[n.kriteriaId] = n.nilai;
    hasil.set(n.wargaId, milik);
  }
  return hasil;
}

// Mengambil semua data yang dibutuhkan sekaligus; null bila periode tidak ada.
async function muatDataPeriode(periodeId: string): Promise<DataPeriode | null> {
  const [periodeDb, kuotaDb, kriteriaDb, wargaDb, nilaiDb, dusunDb] =
    await Promise.all([
      prisma.periode.findUnique({ where: { id: periodeId } }),
      prisma.kuotaDusun.findMany({ where: { periodeId } }),
      prisma.kriteria.findMany({
        orderBy: [{ urutan: "asc" }, { kode: "asc" }],
      }),
      prisma.warga.findMany({
        select: {
          id: true,
          nik: true,
          nama: true,
          dusunId: true,
          tanggalLahir: true,
        },
        orderBy: { nama: "asc" },
      }),
      prisma.nilaiKriteria.findMany({
        select: { wargaId: true, kriteriaId: true, nilai: true },
      }),
      prisma.dusun.findMany({ select: { id: true, nama: true } }),
    ]);
  if (!periodeDb) return null;

  return {
    periode: {
      id: periodeDb.id,
      nama: periodeDb.nama,
      tahun: periodeDb.tahun,
      tanggalAcuan: periodeDb.tanggalAcuan,
      usiaMinimal: periodeDb.usiaMinimal,
      aktif: periodeDb.aktif,
      dipublikasikan: periodeDb.dipublikasikan,
      dihitungPada: periodeDb.dihitungPada,
    },
    kriteria: kriteriaDb.map(
      (k): WpKriteria => ({
        id: k.id,
        kode: k.kode,
        nama: k.nama,
        sifat: k.sifat,
        bobot: k.bobot,
      }),
    ),
    warga: wargaDb,
    nilaiPerWarga: kelompokkanNilaiPerWarga(nilaiDb),
    namaDusunPerId: new Map(dusunDb.map((d) => [d.id, d.nama] as const)),
    kuotaPerDusun: new Map<string, KuotaWp>(
      kuotaDb.map(
        (k) => [k.dusunId, { kuota: k.kuota, cadangan: k.cadangan }] as const,
      ),
    ),
  };
}

function kriteriaBelumLengkap(
  kriteria: ReadonlyArray<WpKriteria>,
  nilai: NilaiPerKriteria,
): ReadonlyArray<WpKriteria> {
  return kriteria.filter((k) => {
    const v = nilai[k.id];
    return v === undefined || !Number.isFinite(v) || v <= 0;
  });
}

// Memisahkan warga yang ikut perhitungan dari yang tereliminasi
// (usia kurang atau nilai kriteria belum lengkap).
function saringWarga(data: DataPeriode): HasilSaringan {
  const { tanggalAcuan, usiaMinimal } = data.periode;
  const kandidat: Kandidat[] = [];
  const tereliminasi: WargaTereliminasi[] = [];

  for (const w of data.warga) {
    const dusunNama = data.namaDusunPerId.get(w.dusunId);
    if (dusunNama === undefined) {
      throw new WpError(`Dusun milik warga ${w.nik} tidak ditemukan.`);
    }
    const usia = hitungUsia(w.tanggalLahir, tanggalAcuan);

    const eliminasi = (alasan: string): WargaTereliminasi => ({
      wargaId: w.id,
      nik: w.nik,
      nama: w.nama,
      dusunNama,
      usia,
      alasan,
    });

    if (usia < usiaMinimal) {
      tereliminasi.push(
        eliminasi(`Usia ${usia} tahun (minimal ${usiaMinimal} tahun)`),
      );
      continue;
    }

    const nilai = data.nilaiPerWarga.get(w.id) ?? {};
    const kurang = kriteriaBelumLengkap(data.kriteria, nilai);
    if (kurang.length > 0) {
      tereliminasi.push(
        eliminasi(`Nilai belum lengkap: ${kurang.map((k) => k.kode).join(", ")}`),
      );
      continue;
    }

    kandidat.push({
      wargaId: w.id,
      nik: w.nik,
      nama: w.nama,
      dusunId: w.dusunId,
      dusunNama,
      usia,
      nilai,
    });
  }

  return { kandidat, tereliminasi };
}

// Menjalankan Weighted Product lalu menentukan peringkat dan status per dusun.
function susunPeringkat(
  kandidat: ReadonlyArray<Kandidat>,
  kriteria: ReadonlyArray<WpKriteria>,
  kuotaPerDusun: ReadonlyMap<string, KuotaWp>,
): HasilPeringkat {
  const alternatif: ReadonlyArray<WpAlternatif> = kandidat.map((c) => ({
    id: c.wargaId,
    nilai: c.nilai,
  }));

  const wp = hitungWeightedProduct(kriteria, alternatif);
  const hasilWpPerWarga = new Map(wp.hasil.map((h) => [h.id, h] as const));
  const kandidatPerId = new Map(kandidat.map((c) => [c.wargaId, c] as const));

  const items: ItemPeringkat[] = kandidat.map((c) => {
    const h = hasilWpPerWarga.get(c.wargaId);
    if (!h) throw new WpError(`Hasil WP untuk warga ${c.nik} tidak ditemukan.`);
    return {
      id: c.wargaId,
      dusunId: c.dusunId,
      nama: c.nama,
      vektorS: h.vektorS,
      vektorV: h.vektorV,
    };
  });

  const peringkat = tentukanPeringkatDanStatus(items, kuotaPerDusun).map(
    (b): BarisPeringkat => {
      const c = kandidatPerId.get(b.id);
      if (!c) throw new WpError(`Data warga ${b.id} tidak ditemukan.`);
      return {
        ...c,
        vektorS: b.vektorS,
        vektorV: b.vektorV,
        peringkatUmum: b.peringkatUmum,
        peringkatDusun: b.peringkatDusun,
        status: b.status,
      };
    },
  );

  return { kriteria: wp.kriteria, peringkat, totalS: wp.totalS };
}

export async function hitungPeriode(
  periodeId: string,
): Promise<HasilPerhitunganPeriode | null> {
  const data = await muatDataPeriode(periodeId);
  if (!data) return null;

  if (data.kriteria.length === 0) {
    return {
      periode: data.periode,
      kriteria: [],
      peringkat: [],
      tereliminasi: [],
      totalS: 0,
    };
  }

  const { kandidat, tereliminasi } = saringWarga(data);
  const { kriteria, peringkat, totalS } = susunPeringkat(
    kandidat,
    data.kriteria,
    data.kuotaPerDusun,
  );

  return { periode: data.periode, kriteria, peringkat, tereliminasi, totalS };
}

export async function hitungUlangDanSimpan(
  periodeId: string,
): Promise<HasilPerhitunganPeriode | null> {
  const hasil = await hitungPeriode(periodeId);
  if (!hasil) return null;

  await prisma.$transaction([
    prisma.hasilPerhitungan.deleteMany({ where: { periodeId } }),
    prisma.snapshotKriteria.deleteMany({ where: { periodeId } }),
    prisma.hasilPerhitungan.createMany({
      data: hasil.peringkat.map((b) => ({
        periodeId,
        wargaId: b.wargaId,
        dusunId: b.dusunId,
        vektorS: b.vektorS,
        vektorV: b.vektorV,
        peringkatUmum: b.peringkatUmum,
        peringkatDusun: b.peringkatDusun,
        status: b.status,
      })),
    }),
    prisma.snapshotKriteria.createMany({
      data: hasil.kriteria.map((k, index) => ({
        periodeId,
        kode: k.kode,
        nama: k.nama,
        sifat: k.sifat,
        bobot: k.bobot,
        bobotNormal: k.bobotNormal,
        pangkat: k.pangkat,
        urutan: index + 1,
      })),
    }),
    prisma.periode.update({
      where: { id: periodeId },
      data: { dihitungPada: new Date() },
    }),
  ]);

  return hasil;
}

export async function hitungUlangPeriodeAktif(): Promise<void> {
  const aktif = await prisma.periode.findFirst({
    where: { aktif: true },
    select: { id: true },
  });
  if (!aktif) return;
  await hitungUlangDanSimpan(aktif.id);
}
