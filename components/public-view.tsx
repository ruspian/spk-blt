import Link from "next/link";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/print-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  Alert,
  angkaClass,
  Badge,
  btnSecondary,
  formatAngka,
  StatusBadge,
  tdClass,
  thClass,
} from "@/components/ui";
import { BATAS_BARIS_RINGKAS } from "@/lib/services/publik";
import { FilterPublik, HasilPublik } from "@/types/publik";
import type { StatusKelayakan } from "@/lib/wp";

export function bangunUrlPublik(
  periode: string | undefined,
  dusun: string | undefined,
  semua = false,
): string {
  const params = new URLSearchParams();
  if (periode) params.set("periode", periode);
  if (dusun) params.set("dusun", dusun);
  if (semua) params.set("semua", "1");
  const teks = params.toString();
  return teks ? `/cek-penerima?${teks}` : "/cek-penerima";
}

function chip(aktif: boolean): string {
  const dasar =
    "min-h-11 max-w-full wrap-break-word rounded-sm border px-4 py-2 text-center text-sm font-semibold transition-colors motion-reduce:transition-none";
  return aktif
    ? `${dasar} border-garis bg-garis text-panel`
    : `${dasar} border-teks-redup bg-panel text-teks hover:border-garis hover:bg-strip`;
}

export function PublicHeader() {
  return (
    <header className="no-print border-b-2 border-garis bg-panel">
      <div className="mx-auto max-w-5xl px-4 pb-4 pt-3 sm:pb-5">
        <div className="flex items-center justify-between gap-3 border-b border-garis-halus pb-3">
          <p className="min-w-0 text-sm font-semibold text-teks-redup">
            Pemerintah Desa Banuroja
          </p>
          <Link href="/" className={`${btnSecondary} shrink-0`}>
            Kembali
          </Link>
        </div>
        <h1 className="mt-3 max-w-2xl font-judul text-2xl font-semibold text-teks sm:text-3xl">
          Daftar Hasil Perankingan Penerima BLT
        </h1>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-sm text-teks-redup">
      <p className="border-t border-garis-halus pt-4">
        Sistem Pendukung Keputusan ini hanya sebagai alat bantu, bukan penentu
        mutlak. Hasil perankingan dapat berubah setelah musyawarah desa.
      </p>
    </footer>
  );
}

export function PublicView({
  filter,
  dusunId,
  isi,
}: {
  filter: FilterPublik;
  dusunId: string | undefined;
  isi: ReactNode;
}) {
  const { periodeTerpilih } = filter;

  return (
    <div className="min-h-dvh">
      <PublicHeader />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {!periodeTerpilih ? (
          <Alert jenis="info">
            Belum ada hasil perankingan yang dipublikasikan. Silakan kembali
            setelah musyawarah desa.
          </Alert>
        ) : (
          <>
            <div className="hidden border-b-2 border-black pb-2 text-center print:block">
              <p className="text-xs font-semibold uppercase tracking-widest">
                Pemerintah Desa Banuroja
              </p>
              <p className="text-base font-bold uppercase">
                Daftar Penerima BLT — {periodeTerpilih.nama}
              </p>
            </div>

            <div className="no-print border border-garis bg-panel">
              <div className="space-y-4 p-4 sm:p-5">
                <div role="group" aria-label="Pilih periode">
                  <p className="mb-2 text-sm font-semibold text-teks">
                    Periode
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {filter.daftarPeriode.map((p) => (
                      <TautanMuat
                        key={p.id}
                        href={bangunUrlPublik(p.id, dusunId)}
                        className={chip(p.id === periodeTerpilih.id)}
                        aktif={p.id === periodeTerpilih.id}
                      >
                        {p.nama}
                      </TautanMuat>
                    ))}
                  </div>
                </div>

                <div role="group" aria-label="Pilih dusun">
                  <p className="mb-2 text-sm font-semibold text-teks">Dusun</p>
                  <div className="flex flex-wrap gap-2">
                    <TautanMuat
                      href={bangunUrlPublik(periodeTerpilih.id, undefined)}
                      className={chip(dusunId === undefined)}
                      aktif={dusunId === undefined}
                    >
                      Semua
                    </TautanMuat>
                    {filter.daftarDusun.map((d) => (
                      <TautanMuat
                        key={d.id}
                        href={bangunUrlPublik(periodeTerpilih.id, d.id)}
                        className={chip(dusunId === d.id)}
                        aktif={dusunId === d.id}
                      >
                        {d.nama}
                      </TautanMuat>
                    ))}
                  </div>
                </div>
              </div>

              <p className="border-t border-garis-halus bg-strip px-4 py-3 text-sm text-teks-redup sm:px-5">
                Penilaian memakai metode Weighted Product. Hanya warga berusia
                minimal {periodeTerpilih.usiaMinimal} tahun yang diikutkan. NIK
                disamarkan untuk melindungi data pribadi.
                {periodeTerpilih.dihitungPada
                  ? ` Diperbarui ${periodeTerpilih.dihitungPada.toLocaleString("id-ID")}.`
                  : ""}
              </p>
            </div>

            <div className="no-print flex sm:justify-end">
              <PrintButton />
            </div>

            {isi}
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}

const ARTI_STATUS: ReadonlyArray<{
  readonly status: StatusKelayakan;
  readonly arti: string;
}> = [
  { status: "SANGAT_LAYAK", arti: "Masuk kuota penerima" },
  { status: "LAYAK", arti: "Masuk daftar cadangan" },
  { status: "TIDAK_LAYAK", arti: "Di luar kuota dan cadangan" },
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
