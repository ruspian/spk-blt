import Link from "next/link";
import { hapusWarga } from "@/app/actions/warga";
import { ConfirmButton } from "@/components/confirm-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  angkaClass,
  Badge,
  btnDanger,
  btnSecondary,
  Card,
  selRapatClass,
  tdClass,
  thClass,
} from "@/components/ui";
import { formatTanggalIndonesia, hitungUsia } from "@/lib/age";
import { prisma } from "@/lib/prisma";
import { bangunUrl } from "@/lib/url";

export const dynamic = "force-dynamic";

const UKURAN_HALAMAN = 25;
const sel = `${tdClass} ${selRapatClass}`;

export default async function DaftarWarga({
  q,
  dusunId,
  halaman,
  tanggalAcuan,
  usiaMinimal,
}: {
  q: string;
  dusunId: string;
  halaman: number;
  tanggalAcuan: Date;
  usiaMinimal: number;
}) {
  const kondisi = {
    ...(dusunId ? { dusunId } : {}),
    ...(q
      ? {
          OR: [
            { nama: { contains: q, mode: "insensitive" as const } },
            { nik: { contains: q } },
          ],
        }
      : {}),
  };

  const [jumlahKriteria, total, daftar] = await Promise.all([
    prisma.kriteria.count(),
    prisma.warga.count({ where: kondisi }),
    prisma.warga.findMany({
      where: kondisi,
      select: {
        id: true,
        nik: true,
        nama: true,
        tanggalLahir: true,
        dusun: { select: { nama: true } },
        _count: { select: { nilai: true } },
      },
      orderBy: [{ nama: "asc" }],
      skip: (halaman - 1) * UKURAN_HALAMAN,
      take: UKURAN_HALAMAN,
    }),
  ]);

  const totalHalaman = Math.max(1, Math.ceil(total / UKURAN_HALAMAN));

  return (
    <Card>
      <p className="mb-3 text-sm text-teks-redup">
        {total.toLocaleString("id-ID")} warga ditemukan — halaman {halaman} dari{" "}
        {totalHalaman}
      </p>
      <div className="overflow-x-auto">
        <table className="tabel-kartu tabel-warga min-w-full">
          <thead>
            <tr>
              <th className={`${thClass} ${selRapatClass}`}>NIK</th>
              <th className={`${thClass} ${selRapatClass}`}>Nama</th>
              <th className={`${thClass} ${selRapatClass}`}>Dusun</th>
              <th className={`${thClass} ${selRapatClass}`}>Tgl lahir</th>
              <th className={`${thClass} ${selRapatClass}`}>Usia</th>
              <th className={`${thClass} ${selRapatClass}`}>Nilai</th>
              <th className={`${thClass} ${selRapatClass}`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftar.length === 0 ? (
              <tr>
                <td className={`${sel} w-kosong`} colSpan={7}>
                  Tidak ada data.
                </td>
              </tr>
            ) : (
              daftar.map((w) => {
                const usia = hitungUsia(w.tanggalLahir, tanggalAcuan);
                const lengkap = w._count.nilai >= jumlahKriteria;
                return (
                  <tr key={w.id}>
                    <td
                      className={`${sel} text-xs ${angkaClass}`}
                      data-label="NIK"
                    >
                      {w.nik}
                    </td>
                    <td className={`${sel} w-nama font-semibold`} data-label="Nama">
                      {w.nama}
                    </td>
                    <td className={sel} data-label="Dusun">
                      {w.dusun.nama}
                    </td>
                    <td className={sel} data-label="Tgl lahir">
                      {formatTanggalIndonesia(w.tanggalLahir)}
                    </td>
                    <td className={sel} data-label="Usia">
                      <span>
                        {usia}{" "}
                        {usia < usiaMinimal ? (
                          <Badge warna="amber">di bawah syarat</Badge>
                        ) : null}
                      </span>
                    </td>
                    <td className={sel} data-label="Nilai">
                      {lengkap ? (
                        <Badge warna="emerald">Lengkap</Badge>
                      ) : (
                        <Badge warna="amber">
                          {w._count.nilai}/{jumlahKriteria}
                        </Badge>
                      )}
                    </td>
                    <td className={`${sel} sel-aksi`} data-label="Aksi">
                      <div className="aksi-grid flex flex-wrap gap-2 md:flex-col xl:flex-row xl:flex-nowrap">
                        <Link
                          href={`/admin/warga/${w.id}`}
                          className={btnSecondary}
                        >
                          Ubah
                        </Link>
                        <form action={hapusWarga}>
                          <input type="hidden" name="id" value={w.id} />
                          <ConfirmButton
                            judul="Hapus data warga?"
                            pesan={`Hapus data ${w.nama} (${w.nik})?`}
                            className={btnDanger}
                          >
                            Hapus
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        {halaman > 1 ? (
          <TautanMuat
            href={bangunUrl(q, dusunId, halaman - 1)}
            className={btnSecondary}
          >
            ← Sebelumnya
          </TautanMuat>
        ) : (
          <span />
        )}
        {halaman < totalHalaman ? (
          <TautanMuat
            href={bangunUrl(q, dusunId, halaman + 1)}
            className={btnSecondary}
          >
            Berikutnya →
          </TautanMuat>
        ) : (
          <span />
        )}
      </div>
    </Card>
  );
}
