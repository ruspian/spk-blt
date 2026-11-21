import Link from "next/link";
import type { ReactNode } from "react";
import { PrintButton } from "@/components/print-button";
import { TautanMuat } from "@/components/tautan-muat";
import {
  Alert,
  Badge,
  formatAngka,
  StatusBadge,
  tdClass,
  thClass,
} from "@/components/ui";
import { BATAS_BARIS_RINGKAS } from "@/lib/services/publik";
import { FilterPublik, HasilPublik } from "@/types/publik";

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
    "max-w-full break-words rounded-xl px-3 py-1.5 text-center text-sm font-medium sm:py-1";
  return aktif
    ? `${dasar} bg-emerald-700 text-white`
    : `${dasar} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
}

export function PublicHeader() {
  return (
    <header className="no-print bg-hutan text-white shadow">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-emerald-200">
            Pemerintah Desa Banuroja
          </p>
          <h1 className="text-xl font-bold sm:text-2xl uppercase">
            Daftar Hasil Perankingan Penerima BLT
          </h1>
        </div>
        <div>
          <Link
            href="/"
            className="rounded-md border border-emerald-400 px-3 py-2 text-sm text-emerald-50 hover:bg-emerald-700 sm:py-1.5"
          >
            Kembali
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-slate-500">
      Sistem Pendukung Keputusan ini hanya sebagai alat bantu, bukan penentu
      mutlak. Hasil perankingan dapat berubah setelah musyawarah desa.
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
    <div className="min-h-screen">
      <PublicHeader />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {!periodeTerpilih ? (
          <Alert jenis="info">
            Belum ada hasil perankingan yang dipublikasikan. Silakan kembali
            setelah musyawarah desa.
          </Alert>
        ) : (
          <>
            <div className="hidden border-b-2 border-slate-800 pb-2 text-center print:block">
              <p className="text-xs font-semibold uppercase tracking-widest">
                Pemerintah Desa Banuroja
              </p>
              <p className="text-base font-bold uppercase">
                Daftar Penerima BLT — {periodeTerpilih.nama}
              </p>
            </div>

            <div className="no-print flex sm:justify-end">
              <PrintButton />
            </div>

            <section className="no-print rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Periode
              </p>
              <div className="flex flex-wrap gap-2">
                {filter.daftarPeriode.map((p) => (
                  <TautanMuat
                    key={p.id}
                    href={bangunUrlPublik(p.id, dusunId)}
                    className={chip(p.id === periodeTerpilih.id)}
                  >
                    {p.nama}
                  </TautanMuat>
                ))}
              </div>

              <p className="mb-2 mt-4 text-sm font-semibold text-slate-700">
                Dusun
              </p>
              <div className="flex flex-wrap gap-2">
                <TautanMuat
                  href={bangunUrlPublik(periodeTerpilih.id, undefined)}
                  className={chip(dusunId === undefined)}
                >
                  Semua
                </TautanMuat>
                {filter.daftarDusun.map((d) => (
                  <TautanMuat
                    key={d.id}
                    href={bangunUrlPublik(periodeTerpilih.id, d.id)}
                    className={chip(dusunId === d.id)}
                  >
                    {d.nama}
                  </TautanMuat>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-500">
                Penilaian memakai metode Weighted Product. Hanya warga berusia
                minimal {periodeTerpilih.usiaMinimal} tahun yang diikutkan. NIK
                disamarkan untuk melindungi data pribadi.
                {periodeTerpilih.dihitungPada
                  ? ` Diperbarui ${periodeTerpilih.dihitungPada.toLocaleString("id-ID")}.`
                  : ""}
              </p>
            </section>

            {isi}
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}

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
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Kriteria &amp; bobot penilaian
          </h2>
          <div className="overflow-x-auto">
            <table className="tabel-kartu min-w-full">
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
                    <td className={tdClass} data-label="Kode">
                      {k.kode}
                    </td>
                    <td className={tdClass} data-label="Kriteria">
                      {k.nama}
                    </td>
                    <td className={tdClass} data-label="Sifat">
                      <Badge
                        warna={k.sifat === "BENEFIT" ? "emerald" : "amber"}
                      >
                        {k.sifat === "BENEFIT" ? "Benefit" : "Cost"}
                      </Badge>
                    </td>
                    <td className={tdClass} data-label="Bobot">
                      {formatAngka(k.bobotNormal * 100, 1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {hasil.kelompok.map((grup) => (
        <section
          key={grup.dusunId}
          className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {grup.dusunNama}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kuota penerima: {grup.kuota} orang · Cadangan:{" "}
              {grup.kuotaCadangan} orang
            </p>
          </div>
          {grup.baris.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada data untuk dusun ini.
            </p>
          ) : (
            <table className="tabel-kartu min-w-full">
              <thead>
                <tr>
                  <th className={thClass}>Peringkat</th>
                  <th className={thClass}>Nama</th>
                  <th className={thClass}>NIK</th>
                  <th className={thClass}>Nilai preferensi (V)</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody>
                {grup.baris.map((b) => (
                  <tr key={b.id}>
                    <td className={tdClass} data-label="Peringkat">
                      {b.peringkatDusun}
                    </td>
                    <td className={`${tdClass} font-medium`} data-label="Nama">
                      {b.nama}
                    </td>
                    <td
                      className={`${tdClass} font-mono text-xs`}
                      data-label="NIK"
                    >
                      {b.nikTersamar}
                    </td>
                    <td className={tdClass} data-label="Nilai preferensi (V)">
                      {formatAngka(b.vektorV, 6)}
                    </td>
                    <td className={tdClass} data-label="Status">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {grup.totalBaris > grup.baris.length ? (
            <p className="no-print mt-3 text-xs text-slate-500">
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
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tampilkan seluruh peringkat
          </TautanMuat>
        </div>
      ) : null}
      {semua && bisaDiringkas ? (
        <div className="no-print flex justify-center">
          <TautanMuat
            href={bangunUrlPublik(periodeId, dusunId, false)}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tampilkan ringkas
          </TautanMuat>
        </div>
      ) : null}
    </>
  );
}
