import { BATAS_BARIS_RINGKAS } from "@/lib/services/publik";
import { HasilPublik } from "@/types/publik";
import { StatusKelayakan } from "@prisma/client";
import {
  angkaClass,
  formatAngka,
  tdClass,
  thClass,
  Badge,
  StatusBadge,
  btnSecondary,
} from "./ui";
import { TautanMuat } from "@/components/tautan-muat";
import { bangunUrlPublik } from "@/lib/url";

const ARTI_STATUS: ReadonlyArray<{
  readonly status: StatusKelayakan;
  readonly arti: string;
}> = [
  { status: "SANGAT_LAYAK", arti: "Masuk Kuota Penerima" },
  { status: "LAYAK", arti: "Kuota Cadangan" },
  { status: "TIDAK_LAYAK", arti: "Tidak Masuk Kuota" },
];

const kartuHasil = "border border-garis-halus bg-panel p-3 sm:p-5";
const judulBagian = "font-judul text-lg font-semibold text-teks";

export function PublicHasil({
  hasil,
  periodeId,
  dusunId,
  semua,
}: {
  hasil: HasilPublik;
  periodeId: string;
  dusunId: string | undefined;
  semua: boolean;
}) {
  const adaYangDiringkas = hasil.kelompok.some(
    (g) => g.totalBaris > g.baris.length,
  );
  const bisaDiringkas = hasil.kelompok.some(
    (g) => g.totalBaris > BATAS_BARIS_RINGKAS,
  );

  return (
    <>
      {hasil.kriteria.length > 0 ? (
        <section className={kartuHasil}>
          <h2 className={`mb-2 md:mb-3 ${judulBagian}`}>
            Kriteria &amp; bobot penilaian
          </h2>
          <div className="overflow-x-auto">
            <table className="tabel-bobot min-w-full">
              <thead>
                <tr>
                  <th className={thClass}>Kode</th>
                  <th className={thClass}>Kriteria</th>
                  <th className={thClass}>Sifat</th>
                  <th className={thClass}>Bobot</th>
                </tr>
              </thead>
              <tbody>
                {hasil.kriteria.map((k) => (
                  <tr key={k.kode}>
                    <td className={`${tdClass} k-urut ${angkaClass}`}>
                      {k.kode}
                    </td>
                    <td className={`${tdClass} k-nama font-medium`}>
                      {k.nama}
                    </td>
                    <td className={`${tdClass} k-sifat`}>
                      <Badge
                        warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                      >
                        {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                      </Badge>
                    </td>
                    <td className={`${tdClass} k-nilai ${angkaClass}`}>
                      {formatAngka(k.bobotNormal * 100, 1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <dl className="no-print grid gap-x-4 gap-y-2 px-1 text-sm sm:grid-cols-3">
        {ARTI_STATUS.map((item) => (
          <div key={item.status} className="flex items-center gap-2">
            <dt className="w-32 shrink-0 sm:w-auto">
              <StatusBadge cap status={item.status} />
            </dt>
            <dd className="min-w-0 text-teks-redup">{item.arti}</dd>
          </div>
        ))}
      </dl>

      {hasil.kelompok.map((grup) => (
        <section key={grup.dusunId} className={kartuHasil}>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-garis pb-2 md:mb-3">
            <h2 className={judulBagian}>{grup.dusunNama}</h2>
            <p className="flex flex-wrap gap-x-4 text-sm text-teks-redup">
              <span>Kuota penerima: {grup.kuota} orang</span>
              <span>Cadangan: {grup.kuotaCadangan} orang</span>
            </p>
          </div>
          {grup.baris.length === 0 ? (
            <p className="py-2 text-sm text-teks-redup">
              Belum ada data untuk dusun ini.
            </p>
          ) : (
            <table className="tabel-peringkat min-w-full">
              <thead>
                <tr>
                  <th className={`${thClass} w-24`}>Peringkat</th>
                  <th className={thClass}>Nama</th>
                  <th className={thClass}>NIK</th>
                  <th className={thClass}>Nilai preferensi (V)</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody>
                {grup.baris.map((b, i) => {
                  const berikut = grup.baris[i + 1];
                  const gantiStatus =
                    berikut !== undefined && berikut.status !== b.status;
                  return (
                    <tr
                      key={b.id}
                      className={gantiStatus ? "batas-status" : undefined}
                    >
                      <td
                        className={`${tdClass} k-urut text-base font-semibold ${angkaClass}`}
                      >
                        {b.peringkatDusun}
                      </td>
                      <td className={`${tdClass} k-nama font-semibold`}>
                        {b.nama}
                      </td>
                      <td
                        className={`${tdClass} k-nik whitespace-nowrap text-xs text-teks-redup ${angkaClass}`}
                      >
                        {b.nikTersamar}
                      </td>
                      <td className={`${tdClass} k-nilai ${angkaClass}`}>
                        {formatAngka(b.vektorV, 6)}
                      </td>
                      <td className={`${tdClass} k-status`}>
                        <StatusBadge cap status={b.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {grup.totalBaris > grup.baris.length ? (
            <p className="no-print mt-3 text-sm text-teks-redup">
              Menampilkan {grup.baris.length} dari {grup.totalBaris} warga di{" "}
              {grup.dusunNama}.
            </p>
          ) : null}
        </section>
      ))}

      {adaYangDiringkas ? (
        <div className="no-print flex justify-center">
          <TautanMuat
            href={bangunUrlPublik(periodeId, dusunId, true)}
            className={btnSecondary}
          >
            Tampilkan seluruh peringkat
          </TautanMuat>
        </div>
      ) : null}
      {semua && bisaDiringkas ? (
        <div className="no-print flex justify-center">
          <TautanMuat
            href={bangunUrlPublik(periodeId, dusunId, false)}
            className={btnSecondary}
          >
            Tampilkan ringkas
          </TautanMuat>
        </div>
      ) : null}
    </>
  );
}
