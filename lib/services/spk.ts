import { hitungUsia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import {
  hitungWeightedProduct,
  tentukanPeringkatDanStatus,
  WpError,
  type ItemPeringkat,
  type KuotaWp,
  type StatusKelayakan,
  type WpAlternatif,
  type WpKriteria,
  type WpKriteriaTernormalisasi,
} from "@/lib/wp";

export interface InfoPeriode {
  readonly id: string;
  readonly nama: string;
  readonly tahun: number;
  readonly tanggalAcuan: Date;
  readonly usiaMinimal: number;
  readonly aktif: boolean;
  readonly dipublikasikan: boolean;
  readonly dihitungPada: Date | null;
}

export interface BarisPeringkat {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
  readonly vektorS: number;
  readonly vektorV: number;
  readonly peringkatUmum: number;
  readonly peringkatDusun: number;
  readonly status: StatusKelayakan;
}

export interface WargaTereliminasi {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly alasan: string;
}

export interface HasilPerhitunganPeriode {
  readonly periode: InfoPeriode;
  readonly kriteria: ReadonlyArray<WpKriteriaTernormalisasi>;
  readonly peringkat: ReadonlyArray<BarisPeringkat>;
  readonly tereliminasi: ReadonlyArray<WargaTereliminasi>;
  readonly totalS: number;
}

interface Kandidat {
  readonly wargaId: string;
  readonly nik: string;
  readonly nama: string;
  readonly dusunId: string;
  readonly dusunNama: string;
  readonly usia: number;
  readonly nilai: Readonly<Record<string, number>>;
}

export async function hitungPeriode(
  periodeId: string,
): Promise<HasilPerhitunganPeriode | null> {
  // Semua bacaan dikirim sekaligus agar tidak saling menunggu. Relasi diambil
  // terpisah (bukan lewat include, yang berjalan berurutan) lalu dipasangkan di sini.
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

  const namaDusunPerId = new Map(dusunDb.map((d) => [d.id, d.nama] as const));
  const nilaiPerWarga = new Map<string, Record<string, number>>();
  for (const n of nilaiDb) {
    let milik = nilaiPerWarga.get(n.wargaId);
    if (!milik) {
      milik = {};
      nilaiPerWarga.set(n.wargaId, milik);
    }
    milik[n.kriteriaId] = n.nilai;
  }

  const periode: InfoPeriode = {
    id: periodeDb.id,
    nama: periodeDb.nama,
    tahun: periodeDb.tahun,
    tanggalAcuan: periodeDb.tanggalAcuan,
    usiaMinimal: periodeDb.usiaMinimal,
    aktif: periodeDb.aktif,
    dipublikasikan: periodeDb.dipublikasikan,
    dihitungPada: periodeDb.dihitungPada,
  };

  const kriteriaWp: ReadonlyArray<WpKriteria> = kriteriaDb.map((k) => ({
    id: k.id,
    kode: k.kode,
    nama: k.nama,
    sifat: k.sifat,
    bobot: k.bobot,
  }));

  if (kriteriaWp.length === 0) {
    return {
      periode,
      kriteria: [],
      peringkat: [],
      tereliminasi: [],
      totalS: 0,
    };
  }

  const kandidat: Kandidat[] = [];
  const tereliminasi: WargaTereliminasi[] = [];

  for (const w of wargaDb) {
    const dusunNama = namaDusunPerId.get(w.dusunId);
    if (dusunNama === undefined) {
      throw new WpError(`Dusun milik warga ${w.nik} tidak ditemukan.`);
    }
    const usia = hitungUsia(w.tanggalLahir, periode.tanggalAcuan);

    if (usia < periode.usiaMinimal) {
      tereliminasi.push({
        wargaId: w.id,
        nik: w.nik,
        nama: w.nama,
        dusunNama,
        usia,
        alasan: `Usia ${usia} tahun (minimal ${periode.usiaMinimal} tahun)`,
      });
      continue;
    }

    const nilai = nilaiPerWarga.get(w.id) ?? {};
    const kriteriaKurang = kriteriaWp.filter((k) => {
      const v = nilai[k.id];
      return v === undefined || !Number.isFinite(v) || v <= 0;
    });
    if (kriteriaKurang.length > 0) {
      tereliminasi.push({
        wargaId: w.id,
        nik: w.nik,
        nama: w.nama,
        dusunNama,
        usia,
        alasan: `Nilai belum lengkap: ${kriteriaKurang.map((k) => k.kode).join(", ")}`,
      });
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

  const alternatif: ReadonlyArray<WpAlternatif> = kandidat.map((c) => ({
    id: c.wargaId,
    nilai: c.nilai,
  }));

  const wp = hitungWeightedProduct(kriteriaWp, alternatif);
  const wpPerAlternatif = new Map(wp.hasil.map((h) => [h.id, h] as const));
  const kandidatPerId = new Map(kandidat.map((c) => [c.wargaId, c] as const));

  const items: ItemPeringkat[] = kandidat.map((c) => {
    const h = wpPerAlternatif.get(c.wargaId);
    if (!h) throw new WpError(`Hasil WP untuk warga ${c.nik} tidak ditemukan.`);
    return {
      id: c.wargaId,
      dusunId: c.dusunId,
      nama: c.nama,
      vektorS: h.vektorS,
      vektorV: h.vektorV,
    };
  });

  const kuotaPerDusun = new Map<string, KuotaWp>(
    kuotaDb.map(
      (k) => [k.dusunId, { kuota: k.kuota, cadangan: k.cadangan }] as const,
    ),
  );

  const berperingkat = tentukanPeringkatDanStatus(items, kuotaPerDusun);

  const peringkat: BarisPeringkat[] = berperingkat.map((b) => {
    const c = kandidatPerId.get(b.id);
    if (!c) throw new WpError(`Data warga ${b.id} tidak ditemukan.`);
    return {
      wargaId: c.wargaId,
      nik: c.nik,
      nama: c.nama,
      dusunId: c.dusunId,
      dusunNama: c.dusunNama,
      usia: c.usia,
      nilai: c.nilai,
      vektorS: b.vektorS,
      vektorV: b.vektorV,
      peringkatUmum: b.peringkatUmum,
      peringkatDusun: b.peringkatDusun,
      status: b.status,
    };
  });

  return {
    periode,
    kriteria: wp.kriteria,
    peringkat,
    tereliminasi,
    totalS: wp.totalS,
  };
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
